'use strict';
// Public CLI, synthetic brains only. Set SYNAPTIC_TEST_ENGRAM to an absolute binary for the live smoke.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'memory-log-'));
const tools = path.resolve(__dirname, '../tools');
const template = fs.readFileSync(path.resolve(__dirname, '../standalone/synaptic/templates/journal/_current.md'), 'utf8');
const day = '2026-01-02';
const entry = {date:day, text:'Keep the synthetic bluejay index'};
const handoff = {date:day, goal:'Finish bluejay', discoveries:'Missing link', accomplished:'Linked bluejay', nextSteps:'Check edges', files:'src/index.js'};
const file = root => path.join(root, 'journal/_current.md');
const read = root => fs.readFileSync(file(root), 'utf8');
const state = path.join(tmp, 'private');
fs.mkdirSync(state, {mode:0o700});
function brain(name, text = template) {
  const root = path.join(tmp, name);
  fs.mkdirSync(path.join(root, 'journal'), {recursive:true});
  fs.writeFileSync(path.join(root, 'BRAIN.md'), '# Synthetic');
  fs.writeFileSync(file(root), text);
  return root;
}
function run(root, op, data, provider = [], status = 0) {
  const p = spawnSync(process.execPath, [path.join(tools,'memory-log.js'),root,op,...provider], {
    input:JSON.stringify(data), encoding:'utf8', cwd:tmp, env:{...process.env,HOME:tmp, ENGRAM_TOKEN:'not-for-provider'}
  });
  assert.equal(p.status, status, p.stderr + p.stdout);
  if (status === 1) { assert.equal(p.stdout,''); return p.stderr.trim(); }
  return JSON.parse(p.stdout);
}
function exercise(bin, fake) {
  const root = brain(fake ? 'fake' : 'real');
  const args = ['--engram',bin,state];
  const missing = ['--engram',path.join(tmp,'absent'),state];
  const fail = run(root,'append',entry,missing,2);
  assert.equal(fail.pending,1);
  assert.equal(fail.journal,'saved');
  assert.equal(fail.reason,'BINARY_NOT_FOUND');
  assert.ok(read(root).includes(entry.text));
  assert.equal(run(root,'boundary',handoff,missing,2).pending,2);
  const pending = read(root);
  const other = brain(root.endsWith('fake') ? 'clone' : 'copy',pending);
  assert.equal(run(other,'replay',undefined,args,2).invalidMarkers,2);
  assert.equal(read(other),pending);
  const edited = brain(fake ? 'edited' : 'edit');
  run(edited,'append',entry,missing,2);
  fs.writeFileSync(file(edited),read(edited).replace('bluejay','unrelated'));
  const stuck = run(edited,'replay',undefined,args,2);
  assert.deepEqual([stuck.delivered,stuck.pending,stuck.invalidMarkers,stuck.action],[0,0,1,'RECONCILE_MARKERS']);
  if (fake) {
    // The test transport persists once, then exits without a valid acknowledgement.
    assert.equal(run(root,'replay',undefined,args,2).pending,2);
    assert.equal(read(root),pending);
  }
  const recovered = run(root,'replay',undefined,args);
  assert.equal(recovered.pending,0);
  assert.equal(recovered.delivered,2);
  assert.equal(run(root,'replay',undefined,args).delivered,0);
  assert.equal(run(root,'append',entry,args).delivered,0);
  if (!fake) {
    // Simulate process death after the provider committed but before local acknowledgement.
    fs.writeFileSync(file(root),pending);
    assert.equal(run(root,'replay',undefined,args).delivered,2);
  }
  assert.equal(run(root,'append',{...entry,text:'Another bluejay'},args).delivered,1);
  const saved = read(root);
  assert.equal(saved.split(entry.text).length,2);
  assert.ok(!saved.includes('<!-- ml:'));
  assert.ok(saved.indexOf(entry.text) < saved.indexOf(handoff.accomplished));
  const home = path.join(state,recovered.project);
  if (fake) {
    const rows = fs.readFileSync(path.join(home,'calls'),'utf8').trim().split('\n').map(line=>JSON.parse(line));
    assert.deepEqual(rows[0],rows[1]);
    assert.equal(rows.length,4);
    assert.ok(rows[0][2].includes(entry.text));
    for (const key of Object.keys(handoff)) assert.ok(rows[2][2].includes(handoff[key]));
    assert.equal(new Set(rows.map(r=>r[r.indexOf('--topic')+1])).size,3);
  } else {
    const neighbor = brain('other live brain');
    const separate = run(neighbor,'append',{...entry,text:'Isolated bluejay'},args);
    assert.notEqual(separate.project,recovered.project);
    const search = spawnSync(bin,['search','bluejay','--project',recovered.project],{
      cwd:home, encoding:'utf8', env:{HOME:home,ENGRAM_DATA_DIR:home,ENGRAM_NO_UPDATE_CHECK:'1'}
    });
    assert.equal(search.status,0,search.stderr);
    assert.match(search.stdout,/Found 3 memories/);
    assert.ok(search.stdout.includes(handoff.accomplished));
    assert.ok(!search.stdout.includes('Isolated bluejay'));
  }
  // With the provider absent, CORE and the existing file reader still see the whole handoff.
  const portable = brain(fake ? 'portable fake' : 'portable real',saved);
  const p = spawnSync(process.execPath,[path.join(tools,'cortex.js'),portable,'read','journal/_current.md','--no-sqlite'],{encoding:'utf8'});
  assert.equal(p.status,0,p.stderr);
  assert.equal(JSON.parse(p.stdout).text,saved);
  assert.equal(run(portable,'append',{...entry,text:'Native again'}).provider,'journal');
}
try {
  const root = brain('é native',template.replace(/\r?\n/g,'\r\n'));
  assert.equal(run(root,'append',entry).provider,'journal');
  run(root,'boundary',handoff);
  const original = read(root);
  assert.ok(!original.includes('<!-- ml:'));
  assert.ok(!/(?<!\r)\n/.test(original));
  const [anchor,watch,log] = original.split(/## Watch List|## Log/);
  assert.ok(anchor.includes(handoff.goal) && anchor.includes(handoff.nextSteps));
  assert.ok(watch.includes(handoff.discoveries));
  assert.ok(log.includes(handoff.accomplished) && log.includes(handoff.files) && log.includes(entry.text));
  run(root,'boundary',handoff);
  for (const data of [{...entry,text:'foo\nbar'},{...entry,prompt:'raw'},{...entry,text:'<!-- ml:fake -->'},{...entry,date:'2026-02-31'}])
    assert.match(run(root,'append',data,[],1),/INVALID/);
  assert.match(run(root,'boundary',{...handoff,goal:''},[],1),/INVALID/);
  assert.equal(read(root),original);
  // Scratch stays in the git-ignored activity folder that curation does not protect.
  assert.deepEqual(fs.readdirSync(path.join(root,'journal')).sort(),['_activity','_current.md']);
  assert.deepEqual(fs.readdirSync(path.join(root,'journal/_activity')),['.gitignore']);
  const lock = path.join(root,'journal/_activity/.memory-log.lock');
  fs.writeFileSync(lock,'active');
  assert.match(run(root,'append',{...entry,text:'While busy'},[],1),/JOURNAL_BUSY/);
  assert.equal(fs.readFileSync(lock,'utf8'),'active');
  const old = new Date(Date.now()-60000);
  fs.utimesSync(lock,old,old);
  assert.equal(run(root,'append',{...entry,text:'After a killed writer'}).journal,'saved');
  assert.ok(!fs.existsSync(lock));
  const store = brain('ambiguous');
  fs.writeFileSync(path.join(store,'INDEX.md'),'---\nsynaptic: store\n---\n');
  assert.match(run(store,'append',entry,[],1),/INVALID_BRAIN/);
  const malformed = brain('malformed',template.replace('## Log','## Logbook'));
  assert.match(run(malformed,'append',entry,[],1),/INVALID_JOURNAL/);
  const full = brain('full',template+'x\n'.repeat(80));
  const over = run(full,'append',entry);
  assert.deepEqual([over.journal,over.overBudget],['saved',true]);
  assert.equal(read(full),template+'x\n'.repeat(80)+'- ['+day+'] '+entry.text+'\n');
  assert.ok(!('overBudget' in run(brain('within budget'),'append',entry)));
  // The Log is not always the last section.
  const notes = '\n---\n\n## Archive notes\n\nKeep me last\n';
  const tail = brain('later section',template+notes);
  run(tail,'append',entry);
  run(tail,'boundary',handoff);
  assert.ok(read(tail).endsWith(notes));
  assert.ok(read(tail).indexOf(entry.text) < read(tail).indexOf(handoff.accomplished));
  assert.equal(read(tail).split('\n').filter(l=>!l.startsWith('- ['+day+']')).join('\n'),template+notes);
  run(tail,'append',entry);
  assert.equal(read(tail).split(entry.text).length,2);
  // Hooks append LF lines to a CRLF checkout.
  const crlf = template.replace(/\r?\n/g,'\r\n')+'- breadcrumb: touched a.md\n';
  const mixed = brain('mixed endings',crlf);
  run(mixed,'append',entry);
  run(mixed,'boundary',handoff);
  run(mixed,'append',entry);
  assert.equal(read(mixed).split(entry.text).length,2);
  assert.equal(read(mixed).split('\n').filter(l=>!l.startsWith('- ['+day+']')).join('\n'),crlf);
  // Parallel writers wait for each other.
  const busy = brain('parallel');
  const parallel = spawnSync(process.execPath,['-e',`
    const {spawn} = require('node:child_process');
    Promise.all(Array.from({length:12},(_,i)=>new Promise(done=>{
      const p = spawn(process.execPath,[process.argv[1],process.argv[2],'append'],{stdio:['pipe','ignore','inherit']});
      p.on('close',done);
      p.stdin.end(JSON.stringify({date:'2026-01-02',text:'writer '+i+' done'}));
    }))).then(codes=>{ process.exitCode = codes.some(Boolean) ? 1 : 0; });
  `,path.join(tools,'memory-log.js'),busy],{encoding:'utf8'});
  assert.equal(parallel.status,0,parallel.stderr);
  for (let i=0;i<12;i++) assert.equal(read(busy).split('writer '+i+' done').length,2);
  {
    // Two writers may take over one stale lock. The one that lost it must not replace the file.
    const {capture} = require('../tools/lib/memory-log');
    const taken = brain('lost lock'), held = path.join(taken,'journal/_activity/.memory-log.lock');
    const sync = fs.fsyncSync;
    fs.fsyncSync = fd=>{ sync(fd); fs.writeFileSync(held,'another writer'); };
    try { assert.throws(()=>capture(taken,'boundary',handoff),{code:'JOURNAL_BUSY'}); } finally { fs.fsyncSync = sync; }
    assert.equal(read(taken),template);
    assert.equal(fs.readFileSync(held,'utf8'),'another writer');
  }
  {
    // Once the entry is in, a later failure is not "nothing was saved".
    const {capture} = require('../tools/lib/memory-log');
    const broken = brain('broken after saving');
    const append = fs.appendFileSync;
    fs.appendFileSync = (to,text)=>{ append(to,text); fs.writeFileSync(to,read(broken).replace('## Watch List','## Renamed')); };
    let result;
    try { result = capture(broken,'append',entry,{name:'test',save:()=>true}); } finally { fs.appendFileSync = append; }
    assert.deepEqual([result.journal,result.action],['saved','CHECK_JOURNAL']);
    assert.ok(read(broken).includes(entry.text));
  }
  if (process.platform !== 'win32') {
    // A hook ignores the lock: its line may land just before a boundary replaces the file.
    const {capture} = require('../tools/lib/memory-log');
    const raced = brain('hook race');
    const rename = fs.renameSync;
    fs.renameSync = (from,to)=>{ fs.appendFileSync(to,'- breadcrumb: late hook\n'); rename(from,to); };
    try { capture(raced,'boundary',handoff); } finally { fs.renameSync = rename; }
    assert.ok(read(raced).includes(handoff.accomplished));
    assert.equal(read(raced).split('late hook').length,2);
  }
  if (process.platform !== 'win32') {
    // The file is already replaced when recovering a late hook line fails: the entry is in.
    const {capture} = require('../tools/lib/memory-log');
    const partial = brain('failed recovery');
    const rename = fs.renameSync, append = fs.appendFileSync;
    fs.renameSync = (from,to)=>{
      append(to,'- breadcrumb: late hook\n'); rename(from,to);
      fs.appendFileSync = ()=>{ throw Object.assign(Error('full'),{code:'ENOSPC'}); };
    };
    let result;
    try { result = capture(partial,'boundary',handoff); } finally { fs.renameSync = rename; fs.appendFileSync = append; }
    assert.deepEqual(result,{provider:'journal',journal:'present',action:'CHECK_JOURNAL'});
    assert.equal(read(partial).split(handoff.accomplished).length,2);
  }
  if (process.platform !== 'win32') {
    const linked = brain('linked');
    fs.unlinkSync(file(linked)); fs.symlinkSync(file(root),file(linked));
    assert.match(run(linked,'append',entry,[],1),/SYMLINK_REF/);
    const fake = path.join(tmp,'fake-engram');
    fs.writeFileSync(fake,'#!'+process.execPath+'\n'+
      'const fs=require("node:fs"); if(process.env.ENGRAM_TOKEN)process.exit(1);\n'+
      'const first=!fs.existsSync("calls"); fs.appendFileSync("calls",JSON.stringify(process.argv.slice(2))+"\\n");\n'+
      'console.log(first?"no acknowledgement":"Memory saved: #1");\n',{mode:0o700});
    exercise(fake,true);
    const spelled = brain('case path');
    const upper = path.join(path.dirname(spelled),'CASE PATH');
    if (fs.existsSync(upper)) // One brain, one project, whatever the spelling of its path.
      assert.equal(run(upper,'append',entry,['--engram',fake,state],2).project,
        run(spelled,'append',entry,['--engram',fake,state]).project);
    const open = path.join(tmp,'open-directory');
    fs.mkdirSync(open); fs.chmodSync(open,0o755);
    const misplaced = brain('misconfigured');
    for (const [bin,dir,reason] of [[fake,open,'DIRECTORY_NOT_PRIVATE'],['engram',state,'PATH_NOT_ABSOLUTE']])
      assert.equal(run(misplaced,'append',entry,['--engram',bin,dir],2).reason,reason);
    const shared = brain('shared fields');
    const absent = ['--engram',path.join(tmp,'absent'),state];
    run(shared,'boundary',handoff,absent,2);
    const second = {...handoff,accomplished:'Checked a second link'};
    assert.equal(run(shared,'boundary',second,absent,2).pending,2);
    assert.equal(read(shared).split(handoff.goal).length,2);
    assert.equal(read(shared).split(handoff.discoveries).length,2);
    run(shared,'replay',undefined,['--engram',fake,state],2);
    assert.equal(run(shared,'replay',undefined,['--engram',fake,state]).delivered,2);
    assert.ok(!read(shared).includes('<!-- ml:'));
    // An old unusable marker must not stop a new entry, nor its own delivery.
    const blocked = brain('blocked');
    run(blocked,'append',entry,absent,2);
    fs.writeFileSync(file(blocked),read(blocked).replace('bluejay','unrelated'));
    fs.appendFileSync(file(blocked),'- quoting <!-- ml:abc --> is only text\n');
    const past = run(blocked,'append',{...entry,text:'New after damage'},['--engram',fake,state],2);
    assert.deepEqual([past.journal,past.pending,past.invalidMarkers],['saved',1,1]);
    const next = run(blocked,'replay',undefined,['--engram',fake,state],2);
    assert.deepEqual([next.delivered,next.pending,next.invalidMarkers],[1,0,1]);
    assert.match(read(blocked),/New after damage\n/);
    // Native capture works while a provider is slow: delivery does not hold the lock.
    const nested = brain('nested');
    const slow = path.join(tmp,'nested-capture');
    fs.writeFileSync(slow,'#!'+process.execPath+'\n'+
      'const r=require("node:child_process").spawnSync(process.execPath,'+JSON.stringify([path.join(tools,'memory-log.js'),nested,'append'])+
      ',{input:JSON.stringify({date:"2026-01-02",text:"Meanwhile"})});\n'+
      'if(r.status)process.exit(1); console.log("Memory saved: #1");\n',{mode:0o700});
    assert.equal(run(nested,'append',entry,['--engram',slow,state]).delivered,1);
    assert.ok(read(nested).includes('Meanwhile') && !read(nested).includes('<!-- ml:'));
    // Keep an unrelated editor's write if it lands during provider delivery.
    const changed = brain('changed');
    const writer = path.join(tmp,'concurrent-save');
    fs.writeFileSync(writer,'#!'+process.execPath+'\n'+
      'require("node:fs").appendFileSync('+JSON.stringify(file(changed))+',"Other writer\\n");\n'+
      'console.log("Memory saved: #1");\n',{mode:0o700});
    assert.equal(run(changed,'append',entry,['--engram',writer,state]).delivered,1);
    assert.ok(read(changed).includes(entry.text) && read(changed).endsWith('Other writer\n'));
    console.log('ok: fake CLI with lost acknowledgement');
  }
  console.log('ok: native, portability and validation');
  if (process.env.SYNAPTIC_TEST_ENGRAM) {
    exercise(process.env.SYNAPTIC_TEST_ENGRAM,false);
    console.log('ok: isolated real Engram CLI');
  } else console.log('skip: set SYNAPTIC_TEST_ENGRAM to run the real CLI');
} finally { fs.rmSync(tmp,{recursive:true,force:true}); }
