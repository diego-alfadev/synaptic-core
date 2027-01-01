'use strict';
// The journal is also the retry queue. Write it first, deliver without holding the
// lock, then acknowledge. No secondary store to reconcile.
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID} = require('node:crypto');
const {createBrain, fault, MAX_DOCUMENT_BYTES} = require('./core-lib');
const {parseFrontmatter} = require('./brain-manifest');
const {sha} = require('./curation-stop');
const ref = 'journal/_current.md';
// Git-ignored by contract and outside the curation snapshot, so a leftover is harmless.
const scratch = 'journal/_activity';
const BUDGET = 80, WAIT_MS = 3000, STALE_MS = 30000, ATTEMPTS = 20;
const headings = ['## Resume Anchor','## Watch List','## Log'];
const markers = /(?: <!-- ml:[a-f0-9]{64} -->)+$/;
const tagFor = id => ' <!-- ml:'+id+' -->';
const eventId = (project,lines) => sha(JSON.stringify([project,...lines]));

function render(op,data) {
  const keys = op === 'append' ? ['date','text'] :
    ['date','goal','discoveries','accomplished','nextSteps','files'];
  if (!data || Object.keys(data).length !== keys.length || keys.some(k=>{
    const v = data[k];
    return typeof v !== 'string' || !v || v.length > 240 || v.trim() !== v ||
      /[\x00-\x1f\x7f-\x9f\u2028\u2029]|<!--|-->/.test(v) || Buffer.from(v).toString() !== v;
  })) throw fault('INVALID_EVENT');
  const date = new Date(data.date);
  if (!/^\d{4}-\d\d-\d\d$/.test(data.date) || !Number.isFinite(date.valueOf()) ||
      date.toISOString().slice(0,10) !== data.date) throw fault('INVALID_DATE');
  const prefix = '- ['+data.date+'] ';
  if (op === 'append') return [prefix+data.text];
  return [
    prefix+'Goal: '+data.goal+' · Next-Steps: '+data.nextSteps,
    prefix+'Discoveries: '+data.discoveries,
    prefix+'Accomplished: '+data.accomplished+' · Files: '+data.files
  ];
}

// Lines keep their own ending: hooks append LF even to a CRLF checkout.
const body = line => line.replace(/\r$/,'');
function parse(text) {
  const lines = text.split('\n');
  if (lines.at(-1) === '') lines.pop();
  return lines;
}
const serialize = lines => lines.join('\n')+'\n';

function sections(lines) {
  const clean = lines.map(line=>line.trimEnd());
  const indexes = headings.map(h=>clean.indexOf(h));
  if (indexes.some((n,i)=>n < 0 || clean.lastIndexOf(headings[i]) !== n ||
      (i && n <= indexes[i-1]))) throw fault('INVALID_JOURNAL');
  return indexes;
}

function sectionEnd(lines,start) {
  const next = lines.findIndex((line,i)=>i > start && /^## /.test(line));
  return next < 0 ? lines.length : next;
}

function insert(lines,event,tag,cr) {
  const indexes = sections(lines);
  const target = event.length === 1 ? [2] : [0,1,2];
  const found = event.map((line,i)=>{
    const start = indexes[target[i]], end = sectionEnd(lines,start);
    return lines.findIndex((s,n)=>n > start && n < end && body(s).replace(markers,'') === line);
  });
  if (found.every(n=>n >= 0)) return false;
  // Work backwards to keep section offsets valid. A discovery shared by
  // two pending handoffs has one semantic line, not two copies.
  for (let i=event.length-1;i>=0;i--) {
    const section = target[i];
    if (found[i] >= 0) {
      const line = lines[found[i]];
      lines[found[i]] = body(line)+tag+line.slice(body(line).length);
      if (section !== 2) lines.splice(indexes[section]+1,0,lines.splice(found[i],1)[0]);
    } else if (section === 2) {
      let at = sectionEnd(lines,indexes[2]);
      if (at < lines.length) while (/^\s*(?:---\s*)?$/.test(lines[at-1])) at--;
      lines.splice(at,0,event[i]+tag+cr);
    } else lines.splice(indexes[section]+1,0,event[i]+tag+cr);
  }
  return true;
}

// Only complete records of this brain are ready. Copied, edited or partial ones are
// counted and left alone: never forward them to a different project.
function queue(lines,project) {
  const indexes = sections(lines);
  const groups = new Map();
  for (const [i,raw] of lines.entries()) {
    const line = body(raw), text = line.replace(markers,'');
    for (const [,id] of line.slice(text.length).matchAll(/<!-- ml:([a-f0-9]{64}) -->/g)) {
      if (!groups.has(id)) groups.set(id,{id,lines:[],positions:[]});
      const group = groups.get(id);
      group.lines.push(text);
      group.positions.push(i);
    }
  }
  const all = [...groups.values()];
  const ready = all.filter(({id,lines:text,positions:p})=>eventId(project,text) === id &&
    (p.length === 1 && p[0] > indexes[2] ||
     p.length === 3 && p[0] > indexes[0] && p[0] < indexes[1] && p[1] > indexes[1] && p[1] < indexes[2] && p[2] > indexes[2]));
  // Order comes from the Log, not the most-recent-first anchor.
  ready.sort((a,b)=>a.positions.at(-1)-b.positions.at(-1));
  return {ready, invalid:all.length-ready.length};
}

const pause = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);

// The lock covers file work only (milliseconds), so an old one belongs to a killed writer.
function locked(root,work) {
  const dir = path.join(root,scratch);
  fs.mkdirSync(dir,{recursive:true});
  if (fs.lstatSync(dir).isSymbolicLink()) throw fault('SYMLINK_REF');
  // Exclusive, so a dangling link in a copied brain is never followed.
  try { fs.writeFileSync(path.join(dir,'.gitignore'),'*\n!.gitignore\n',{flag:'wx'}); }
  catch (e) { if (e.code !== 'EEXIST') throw e; }
  const lock = path.join(dir,'.memory-log.lock');
  const token = randomUUID();
  for (const deadline = Date.now()+WAIT_MS;;) {
    try { fs.writeFileSync(lock,token,{flag:'wx',mode:0o600}); break; }
    catch (e) {
      // Windows reports EPERM while another process is deleting the file.
      if (e.code !== 'EEXIST' && !(process.platform === 'win32' && e.code === 'EPERM')) throw e;
      try { if (Date.now()-fs.statSync(lock).mtimeMs > STALE_MS) { fs.unlinkSync(lock); continue; } }
      catch (_) { /* Released meanwhile. */ }
      if (Date.now() > deadline) throw fault('JOURNAL_BUSY');
      pause(20);
    }
  }
  const held = () => { try { return fs.readFileSync(lock,'utf8') === token; } catch (_) { return false; } };
  try { return work(dir,held); }
  finally { if (held()) fs.unlinkSync(lock); }
}

// False when somebody else changed the journal since it was read.
function replace(file,dir,held,before,after) {
  const previous = Buffer.from(before);
  const temp = path.join(dir,'.memory-log.'+randomUUID()+'.tmp');
  let old;
  try {
    const fd = fs.openSync(temp,'wx',0o600);
    try {
      fs.writeFileSync(fd,after);
      fs.fchmodSync(fd,fs.statSync(file).mode & 0o777);
      fs.fsyncSync(fd);
    } finally { fs.closeSync(fd); }
    // Hooks append without the lock. Keep the replaced file open to recover a line that
    // lands between the comparison and the rename. Windows cannot replace an open file.
    if (process.platform !== 'win32') old = fs.openSync(file,'r');
    if (!fs.readFileSync(file).equals(previous)) return false;
    // Two writers can take over the same stale lock; only its last owner may replace the file.
    if (!held()) throw fault('JOURNAL_BUSY');
    fs.renameSync(temp,file);
    if (old !== undefined) {
      pause(5); // A hook that already opened the old file still has to write.
      const late = fs.readFileSync(old);
      if (late.length > previous.length && late.subarray(0,previous.length).equals(previous))
        fs.appendFileSync(file,late.subarray(previous.length));
    }
    return true;
  } finally {
    if (old !== undefined) fs.closeSync(old);
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

// Apply `change` to the current lines until no other writer interferes. It returns false for a no-op.
function update(root,brain,change) {
  const file = path.join(root,ref);
  return locked(root,(dir,held)=>{
    for (let i=0;i<ATTEMPTS;i++) {
      const before = brain.read(ref).text;
      const lines = parse(before), original = [...lines];
      if (!change(lines,before.includes('\r\n') ? '\r' : '')) return false;
      const after = serialize(lines);
      if (Buffer.byteLength(after) > MAX_DOCUMENT_BYTES) throw fault('JOURNAL_FULL');
      // A new last line needs no rewrite, so it cannot overwrite anybody else's.
      if (lines.length === original.length+1 && original.every((line,n)=>line === lines[n])) {
        fs.appendFileSync(file,(before.endsWith('\n') ? '' : '\n')+lines.at(-1)+'\n');
        return true;
      }
      if (replace(file,dir,held,before,after)) return true;
    }
    throw fault('JOURNAL_CHANGED');
  });
}

function capture(input,op,data,provider) {
  // The native path also settles letter case, so one brain keeps one project.
  const root = fs.realpathSync.native(input);
  const brain = createBrain(root);
  if (fs.existsSync(path.join(root,'INDEX.md'))) {
    const manifest = parseFrontmatter(brain.read('INDEX.md').text.split(/\r?\n/));
    if (manifest?.synaptic === 'store') throw fault('INVALID_BRAIN');
  }
  const project = 'synaptic-'+sha(root).slice(0,24);
  const event = op === 'replay' ? null : render(op,data);
  brain.read(ref); // Reject symlink components before writing anything beside it.
  const tag = provider && event ? tagFor(eventId(project,event)) : '';
  const check = journal => ({provider:provider ? provider.name : 'journal', journal, action:'CHECK_JOURNAL'});
  // Exit 1 means "not saved", so look before saying it: a second copy would follow.
  const present = () => { try { return !insert(parse(brain.read(ref).text),event,'',''); } catch (_) { return false; } };
  let saved;
  try { saved = event && update(root,brain,(lines,cr)=>insert(lines,event,tag,cr)); }
  catch (e) { if (event && present()) return check('present'); throw e; }
  try { return deliver(root,brain,project,provider,saved ? 'saved' : event ? 'present' : 'unchanged'); }
  catch (e) { if (!event) throw e; return check(saved ? 'saved' : 'present'); }
}

function deliver(root,brain,project,provider,journal) {
  const lines = parse(brain.read(ref).text);
  const result = {provider:provider ? provider.name : 'journal',
    journal,
    ...(lines.length > BUDGET ? {overBudget:true} : {})};
  if (!provider) return {...result, pendingMarkers:lines.some(line=>markers.test(body(line)))};
  const {ready,invalid} = queue(lines,project);
  const done = [];
  let reason;
  for (const item of ready) {
    try { provider.save({root,project,id:item.id,lines:item.lines}); }
    catch (e) { reason = e.code && /^[A-Z_]+$/.test(e.code) ? e.code : 'PROVIDER_FAILED'; break; }
    done.push(tagFor(item.id));
  }
  let delivered = done.length;
  if (delivered) {
    try {
      update(root,brain,current=>{
        let changed = false;
        for (const [i,line] of current.entries()) {
          current[i] = done.reduce((text,mark)=>text.replace(mark,''),line);
          changed ||= current[i] !== line;
        }
        return changed;
      });
    } catch (_) { delivered = 0; reason = 'NOT_ACKNOWLEDGED'; } // Retryable too.
  }
  const pending = ready.length-delivered;
  return {...result,project,delivered,pending,
    ...(invalid ? {invalidMarkers:invalid} : {}),
    ...(pending ? {action:'REPLAY_REQUIRED',reason} : invalid ? {action:'RECONCILE_MARKERS'} : {})};
}
module.exports = {capture};
