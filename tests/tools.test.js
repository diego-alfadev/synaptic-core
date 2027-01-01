#!/usr/bin/env node
// tests/tools.test.js - behavioural tests for tools/*.js.
//
// Zero dependencies (node:* only) and a tiny built-in runner instead of node:test: tools/ claims
// "Node >= 18", node:test's output format differs across 18 / 20 / 22 / 24, and every failure here is
// also emitted as a GitHub `::error::` annotation so it is readable without opening the job log.
// Every fixture is built in the OS temp directory; nothing here reads or writes a real brain.
//
// Run: node tests/tools.test.js        exit 0 = every test passed
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const TOOLS = path.join(ROOT, 'tools');
const TEMPLATES = path.join(ROOT, 'standalone', 'synaptic', 'templates');
const IN_CI = !!process.env.GITHUB_ACTIONS;
const TODAY = new Date().toISOString().slice(0, 10);

// --- runner -------------------------------------------------------------------------------------
let n = 0;
let failed = 0;
const scratch = [];
const ghEsc = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');

function test(name, fn) {
  n++;
  try {
    fn();
    console.log(`ok ${n} - ${name}`);
  } catch (e) {
    failed++;
    const msg = (e && e.message ? e.message : String(e)).split('\n').slice(0, 14).join('\n');
    console.log(`not ok ${n} - ${name}\n  # ${msg.replace(/\n/g, '\n  # ')}`);
    if (IN_CI) console.log(`::error title=tools.test.js (node ${process.version})::${ghEsc(`${name}\n${msg}`)}`);
  }
}
function info(m) {
  console.log(`# info: ${m}`);
  if (IN_CI) console.log(`::notice title=tools.test.js (node ${process.version})::${ghEsc(m)}`);
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const tail = (s) => s.split('\n').slice(-20).join('\n');

// --- fixtures -----------------------------------------------------------------------------------
function tmp(tag) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), `syn-${tag}-`));
  scratch.push(d);
  return d;
}
function write(root, rel, content) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
  return p;
}
function copyDir(src, dst) {   // fs.cpSync is experimental on Node 18; this is the boring version
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}
function snapshot(dir) {   // every directory, file path and content under dir, for "nothing changed"
  const out = {};          // assertions; directories count, since creating them is a tool side effect
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { out[`${path.relative(dir, p)}/`] = 'dir'; walk(p); }
      else out[path.relative(dir, p)] = fs.readFileSync(p, 'base64');
    }
  })(dir);
  return JSON.stringify(out);
}
function tool(name, args) {
  const r = spawnSync(process.execPath, [path.join(TOOLS, name), ...args], {
    encoding: 'utf8', input: '', timeout: 120000,
  });
  if (r.error) throw r.error;
  return { code: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}
function node(title, body, frontmatter) {
  const fm = frontmatter || [
    `description: ${title}`, 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]',
  ];
  return ['---', ...fm, '---', '', `# ${title}`, '', body || '', ''].join('\n');
}
// A minimal brain that MUST pass check.js. Every negative case below is this brain plus one mutation,
// so a failure points at exactly one rule.
function validBrain() {
  const b = path.join(tmp('brain'), '.synaptic');
  write(b, 'BRAIN.md', '# CI fixture brain\n\nA minimal valid brain built by tests/tools.test.js.\n');
  write(b, 'knowledge/INDEX.md', '# Index\n\n- [[alpha/_index]]\n');
  write(b, 'knowledge/alpha/_index.md', '# Alpha\n\n- [[node-one]]\n- [[node-two]]\n');
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]].'));
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].'));
  return b;
}
function check(brain, expectCode, includes) {
  const r = tool('check.js', [brain]);
  assert(r.code === expectCode, `check.js exited ${r.code}, expected ${expectCode}\n${tail(r.out)}`);
  for (const s of includes || []) assert(r.out.includes(s), `check.js output lacks: ${s}\n${tail(r.out)}`);
  return r;
}
const TASK_HEAD = '| id | status | title | home | from | note | updated |\n|---|---|---|---|---|---|---|\n';
const PROP_HEAD = '| id | status | title | from | to | note | updated |\n|---|---|---|---|---|---|---|\n';

// --- check.js: the contract -----------------------------------------------------------------------
test('check.js: a minimal valid brain exits 0', () => { check(validBrain(), 0); });

// The wiki-only layout exactly as references/init.md generates it: shipped templates, filled in.
function wikiBrain() {
  const b = path.join(tmp('wiki'), '.synaptic');
  const templates = path.join(__dirname, '..', 'standalone', 'synaptic', 'templates');
  const fill = (rel) => fs.readFileSync(path.join(templates, rel), 'utf8')
    .replace(/\{\{YYYY-MM-DD\}\}/g, TODAY).replace(/\{\{project\|role\|org\|life\}\}/g, 'project');
  write(b, 'BRAIN.md', fill('BRAIN.wiki.md').replace(/\{\{[^}]*\}\}/g, 'Synthetic'));
  write(b, 'knowledge/INDEX.md', '# Index\n\n- [[alpha/_index]] — first cluster\n');
  write(b, 'knowledge/alpha/_index.md', '# Alpha\n\n- [[node-one]] — first page\n- [[node-two]] — second page\n');
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'See [[node-two]]; the table is [[environments]].'));
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'See [[node-one]].'));
  write(b, 'registries/_index.md', `${fill('registries/_index.md')}\n- [[environments]] — where it runs\n`);
  write(b, 'registries/environments.md', node('Environments', '| Name |\n|---|\n| test |', [
    'description: Environments', 'type: registry', 'status: active', `updated: ${TODAY}`, 'tags: [ci]']));
  write(b, 'references/_index.md', fill('references/_index.md'));
  return b;
}

test('wiki-only: the generated layout passes clean and no tool adds another part', () => {
  const b = wikiBrain(), before = snapshot(b);
  check(b, 0, ['0 error(s), 0 warning(s)']);
  const out = path.join(tmp('wiki-out'), 'export.md');
  const exported = tool('export.js', [b, out]);
  assert(exported.code === 0, tail(exported.out));
  const pasted = fs.readFileSync(out, 'utf8');
  assert(pasted.includes('registries/environments.md'), 'export lacks the registry');
  assert(pasted.includes('SYNAPTIC HAND-BACK'), 'a chat that gets the export cannot hand a change back');
  const entry = JSON.stringify({ date: TODAY, text: 'No journal here' });
  const log = spawnSync(process.execPath, [path.join(__dirname, '..', 'tools', 'memory-log.js'), b, 'append'], { input: entry, encoding: 'utf8' });
  assert(log.status === 1, `memory-log must refuse a brain without a journal: ${log.stdout}`);
  assert(snapshot(b) === before, 'a tool changed the brain');
});

test('wiki-only: a second boot template, and the full one keeps every part on', () => {
  const templates = path.join(__dirname, '..', 'standalone', 'synaptic', 'templates');
  const wiki = fs.readFileSync(path.join(templates, 'BRAIN.wiki.md'), 'utf8');
  const full = fs.readFileSync(path.join(templates, 'BRAIN.md'), 'utf8');
  assert(/^parts: \[knowledge, registries, references\]$/m.test(wiki), 'the wiki template lacks its parts');
  assert(!/^parts:/m.test(full), 'the full template must not carry parts: absent means all');
  assert(!/`(?:journal|harness|playgrounds|tasks|proposals|templates)\//.test(wiki), 'the wiki template points at a part it lacks');
  assert(/commit each save at once/.test(wiki) && /Push: \{\{only when the owner asks \|/.test(wiki), 'the wiki template lacks its commit rule or the owner\'s push choice');
  assert(!/commit each save/.test(full), 'the commit rule is for knowledge-only brains');
  assert(/When the owner pastes such a block/.test(wiki) && !/When you receive such a block/.test(wiki), 'a block from anyone would be saved as if the owner had asked');
  assert(/follow the indexes before you say that it is not recorded/.test(wiki), 'a failed text search would pass for an answer');
  assert(/fetch before each save/.test(wiki) && /never force/.test(wiki) && /conversation resumed later/.test(wiki), 'the wiki template lets a session save over newer work');
});

test('check.js: a missing path exits 1', () => {
  check(path.join(tmp('nopath'), 'does-not-exist'), 1, ['path not found']);
});

test('check.js: missing BRAIN.md is an error', () => {
  const b = validBrain(); fs.rmSync(path.join(b, 'BRAIN.md'));
  check(b, 1, ['BRAIN.md is missing']);
});

test('check.js: missing knowledge/INDEX.md is an error', () => {
  const b = validBrain(); fs.rmSync(path.join(b, 'knowledge', 'INDEX.md'));
  check(b, 1, ['knowledge/INDEX.md is missing']);
});

test('check.js: a v0.3 knowledge/_tree.yaml is an error (issue #4: the artifact v1 deleted)', () => {
  const b = validBrain(); write(b, 'knowledge/_tree.yaml', 'nodes: []\n');
  check(b, 1, ['v0.x leftover file: knowledge/_tree.yaml']);
});

test('check.js: a v0.x inventory/ directory is an error', () => {
  const b = validBrain(); write(b, 'inventory/people.md', '# People\n');
  check(b, 1, ['v0.x leftover directory: inventory/']);
});

test('check.js: a node without frontmatter is an error', () => {
  const b = validBrain(); write(b, 'knowledge/alpha/node-two.md', '# Node two\n\nNo frontmatter.\n');
  check(b, 1, ['missing frontmatter']);
});

for (const field of ['description', 'type', 'status', 'updated', 'tags']) {
  test(`check.js: a node missing required "${field}" is an error`, () => {
    const b = validBrain();
    const fm = [`description: Node two`, 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]']
      .filter((l) => !l.startsWith(`${field}:`));
    write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
    check(b, 1, [`frontmatter missing required field: ${field}`]);
  });
}

test('check.js: a node no MOC references is an error', () => {
  const b = validBrain(); write(b, 'knowledge/alpha/orphan-node.md', node('Orphan node', ''));
  check(b, 1, ['node "orphan-node" not referenced']);
});

test('check.js: a cluster _index.md not linked from INDEX.md is an error', () => {
  const b = validBrain(); write(b, 'knowledge/gamma/_index.md', '# Gamma\n');
  check(b, 1, ['cluster _index.md not linked from knowledge/INDEX.md']);
});

test('check.js: a broken wikilink is an error', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]] and [[does-not-exist]].'));
  check(b, 1, ['broken wikilink: [[does-not-exist]]']);
});

test('check.js: a non-kebab-case filename is an error', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/_index.md', '# Alpha\n\n- [[node-one]]\n- [[node-two]]\n- [[Bad_Name]]\n');
  write(b, 'knowledge/alpha/Bad_Name.md', node('Bad name', ''));
  check(b, 1, ['filename is not kebab-case']);
});

test('check.js: a duplicate basename across clusters is an error', () => {
  const b = validBrain();
  write(b, 'knowledge/INDEX.md', '# Index\n\n- [[alpha/_index]]\n- [[beta/_index]]\n');
  write(b, 'knowledge/beta/_index.md', '# Beta\n\n- [[node-one]]\n');
  write(b, 'knowledge/beta/node-one.md', node('Node one again', ''));
  check(b, 1, ['duplicate basename: "node-one.md"']);
});

test('check.js: a registry without "type: registry" is an error', () => {
  const b = validBrain();
  write(b, 'registries/_index.md', '# Registries\n\n- [[people]]\n');
  write(b, 'registries/people.md', node('People', ''));
  check(b, 1, ['registry file missing "type: registry" frontmatter']);
});

test('check.js: MIGRATION_DONE.md inside knowledge/ is an error', () => {
  const b = validBrain(); write(b, 'knowledge/MIGRATION_DONE.md', '# Done\n');
  check(b, 1, ['non-live artifact in knowledge/: MIGRATION_DONE.md']);
});

// --- check.js: regressions for shipped fixes (each must stay GREEN) --------------------------------
test('check.js: a wikilink inside a fenced code block is not a broken link (regression: v1.2.0 council fix)', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]].\n\n```\n[[not-a-real-link]]\n```'));
  check(b, 0);
});

test('check.js: a wikilink inside an HTML comment is not a broken link', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]].\n\n<!-- [[not-a-real-link]] -->'));
  check(b, 0);
});

test('check.js: a wikilink inside inline code is not a broken link', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]]; syntax is `[[not-a-real-link]]`.'));
  check(b, 0);
});

test('check.js: a YAML comment before the first list item does not drop the list (regression)', () => {
  const b = validBrain();
  const fm = ['description: Node two', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags:', '# a comment', '  - ci'];
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
  const r = check(b, 0);
  assert(!r.out.includes('"tags" is an empty list'), `tags list was dropped\n${tail(r.out)}`);
});

test('check.js: warnings alone never fail the run (stale node)', () => {
  const b = validBrain();
  const fm = ['description: Node two', 'type: concept', 'status: active', 'updated: 2000-01-01', 'tags: [ci]'];
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
  check(b, 0, ['stale:']);
});

test('check.js: an old status: archived node is not reported stale', () => {
  const b = validBrain();
  const fm = ['description: Node two', 'type: concept', 'status: archived', 'updated: 2000-01-01', 'tags: [ci]'];
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
  const r = check(b, 0);
  assert(!r.out.includes('stale:'), `archived node reported stale\n${tail(r.out)}`);
});

test('check.js: a mistyped status warns but does not fail', () => {
  const b = validBrain();
  const fm = ['description: Node two', 'type: concept', 'status: actve', `updated: ${TODAY}`, 'tags: [ci]'];
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
  check(b, 0, ['"status" is "actve"']);
});

// references/: a folder with its own index, and OS junk, are not unindexed references.
const UNINDEXED = 'not mentioned in references/_index.md';
function unindexed(out) {
  return out.split('\n').filter((l) => l.includes(UNINDEXED)).map((l) => l.slice(l.indexOf(UNINDEXED) + UNINDEXED.length + 2).trim());
}
function samplesBrain(indexLine, readme) {
  const b = validBrain();
  write(b, 'references/_index.md', `# References\n\n${indexLine}\n`);
  write(b, 'references/samples/README.md', readme || '# Samples\n\n- a-sample.md\n- [B](b-sample.txt)\n');
  write(b, 'references/samples/a-sample.md', 'Sample A.\n');
  write(b, 'references/samples/b-sample.txt', 'Sample B.\n');
  return b;
}

test('check.js: a references/ folder named in _index.md whose README lists its files is indexed', () => {
  for (const line of ['- [Samples](samples/): writing samples.', '- `references/samples/`', '- [[samples]]', '- [S](./samples)']) {
    const r = check(samplesBrain(line), 0);
    assert(unindexed(r.out).length === 0, `"${line}" left warnings: ${unindexed(r.out).join(', ')}\n${tail(r.out)}`);
  }
});

test('check.js: a references/ folder can index its files in its own _index.md instead of a README', () => {
  const b = samplesBrain('- [Samples](samples/)');
  fs.rmSync(path.join(b, 'references/samples/README.md'));
  write(b, 'references/samples/_index.md', '# Samples\n\n- a-sample.md\n- b-sample.txt\n');
  const got = unindexed(check(b, 0).out);
  assert(got.length === 0, `left warnings: ${got.join(', ')}`);
});

test('check.js: a file the folder README does not list still warns', () => {
  const b = samplesBrain('- [Samples](samples/)');
  write(b, 'references/samples/c-sample.md', 'Sample C.\n');
  const got = unindexed(check(b, 0).out);
  assert(got.length === 1 && got[0] === 'samples/c-sample.md', `expected only samples/c-sample.md, got: ${got.join(', ')}`);
});

test('check.js: a folder _index.md names only as part of another name does not index its files', () => {
  for (const line of ['- [Old](old-samples/)', '- samples-old/', '- the samples we keep']) {
    const got = unindexed(check(samplesBrain(line), 0).out).sort();
    assert(got.join(',') === 'samples/README.md,samples/a-sample.md,samples/b-sample.txt',
      `"${line}" should leave the folder unindexed, got: ${got.join(', ')}`);
  }
});

test('check.js: OS junk under references/ is skipped; a genuinely unindexed reference still warns', () => {
  const b = samplesBrain('- [Samples](samples/)');
  write(b, 'references/.DS_Store', '\0');
  write(b, 'references/samples/Thumbs.db', '\0');
  write(b, 'references/desktop.ini', '[.ShellClassInfo]\n');
  write(b, 'references/loose.md', 'Not indexed anywhere.\n');
  const got = unindexed(check(b, 0).out);
  assert(got.length === 1 && got[0] === 'loose.md', `expected only loose.md, got: ${got.join(', ')}`);
});

// Informational, never gating: what check.js says about the skill templates copied verbatim. The
// real Day-1 flow is agent-driven (/synaptic-init fills the placeholders), so a verbatim copy is not
// expected to pass - but the first CI run should record exactly which rules fire.
(function templatesVerbatim() {
  try {
    const b = path.join(tmp('templates'), '.synaptic');
    copyDir(TEMPLATES, b);
    const r = tool('check.js', [b]);
    const errs = r.out.split('\n').filter((l) => /error|missing|not linked|not referenced|broken/i.test(l)).slice(0, 4);
    info(`templates copied verbatim: check.js exit ${r.code}${errs.length ? ` - ${errs.map((s) => s.trim()).join(' | ')}` : ''}`);
  } catch (e) {
    info(`templates copied verbatim: could not run (${e.message})`);
  }
})();

// --- graph.js: the offline promise ------------------------------------------------------------------
test('graph.js: writes a single-file HTML graph with no external resources', () => {
  const b = validBrain();
  const out = path.join(tmp('graph'), 'g.html');
  const r = tool('graph.js', [b, '--out', out]);
  assert(r.code === 0, `graph.js exited ${r.code}\n${tail(r.out)}`);
  assert(fs.existsSync(out), 'no HTML written');
  const html = fs.readFileSync(out, 'utf8');
  assert(!/<script[^>]*\bsrc\s*=/i.test(html), 'has <script src=...>');
  assert(!/<link[^>]*\bhref\s*=/i.test(html), 'has <link href=...>');
  assert(!/@import/i.test(html), 'has a CSS @import');
  const urls = (html.match(/https?:\/\/[^\s"'<>)]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/'));
  assert(urls.length === 0, `references external URLs: ${[...new Set(urls)].slice(0, 5).join(', ')}`);
  assert(html.includes('node-one') && html.includes('node-two'), 'graph does not contain the fixture nodes');
});

test('graph.js: the archived filter keys on status, which the page data carries', () => {
  const b = validBrain();
  const fm = ['description: Node two', 'type: concept', 'status: archived', `updated: ${TODAY}`, 'tags: [ci]'];
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'Relates to [[node-one]].', fm));
  const out = path.join(tmp('graph'), 'g.html');
  const r = tool('graph.js', [b, '--out', out]);
  assert(r.code === 0, `graph.js exited ${r.code}\n${tail(r.out)}`);
  const html = fs.readFileSync(out, 'utf8');
  assert(/"status":\s*"archived"/.test(html), 'page data lacks status: archived');
  assert(html.includes('n.status === "archived"'), 'archived filter does not test status');
  assert(!html.includes('n.lifecycle === "archived"'), 'archived filter still tests lifecycle');
});

// --- brain-graph.js / graph.js: direction and type --------------------------------------------------
// z-new supersedes a-old; a-old's body links back to z-new. a-old is read first, so an undirected,
// first-type-wins graph records the pair as a plain wikilink.
function supersedeBrain() {
  const b = validBrain();
  write(b, 'knowledge/alpha/_index.md', '# Alpha\n\n- [[node-one]]\n- [[node-two]]\n- [[a-old]]\n- [[z-new]]\n');
  write(b, 'knowledge/alpha/a-old.md', node('Old', 'Replaced by [[z-new]].'));
  write(b, 'knowledge/alpha/z-new.md', node('New', 'The current answer.', [
    'description: New', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]',
    'supersedes:', '  - "[[a-old]]"',
  ]));
  return b;
}

test('brain-graph.js: directed edges keep source, target and type; a typed edge is never replaced by a wikilink', () => {
  const { buildBrainGraph } = require(path.join(TOOLS, 'lib', 'brain-graph.js'));
  const g = buildBrainGraph(supersedeBrain());
  const pair = g.edges.filter((e) => [e.from, e.to].sort().join('|') === 'a-old|z-new');
  assert(JSON.stringify(pair.map((e) => `${e.from}>${e.to}:${e.type}`).sort()) ===
    JSON.stringify(['a-old>z-new:wikilink', 'z-new>a-old:supersedes']), `directed edges: ${JSON.stringify(pair)}`);
  const und = g.edgeList.filter((e) => e.a === 'a-old' && e.b === 'z-new');
  assert(und.length === 1 && und[0].type === 'supersedes', `undirected pair: ${JSON.stringify(und)}`);
});

test('brain-graph.js: neighbours answers "inbound supersedes of B" with A', () => {
  const { buildBrainGraph, neighbours } = require(path.join(TOOLS, 'lib', 'brain-graph.js'));
  const g = buildBrainGraph(supersedeBrain());
  const inbound = neighbours(g, 'a-old', { type: 'supersedes', direction: 'in' });
  assert(JSON.stringify(inbound) === JSON.stringify([{ id: 'z-new', type: 'supersedes', direction: 'in' }]),
    `inbound supersedes of a-old: ${JSON.stringify(inbound)}`);
  assert(neighbours(g, 'a-old', { type: 'supersedes', direction: 'out' }).length === 0, 'a-old supersedes nothing');
  assert(neighbours(g, 'z-new', { direction: 'both' }).length === 2, 'z-new has one edge each way');
});

test('graph.js: --neighbours prints the inbound edge and writes no HTML', () => {
  const b = supersedeBrain();
  const out = path.join(tmp('nb'), 'g.html');
  const r = tool('graph.js', [b, '--neighbours', 'a-old', '--type', 'supersedes', '--direction', 'in', '--out', out]);
  assert(r.code === 0, `graph.js --neighbours exited ${r.code}\n${tail(r.out)}`);
  assert(/z-new\s+--\[supersedes\]-->\s+a-old/.test(r.out), `no inbound supersedes line\n${tail(r.out)}`);
  assert(!fs.existsSync(out), 'HTML written in neighbours mode');
  const missing = tool('graph.js', [b, '--neighbours', 'no-such-node', '--out', out]);
  assert(missing.code === 1 && missing.out.includes('no-such-node'), `unknown node not refused\n${tail(missing.out)}`);
  const typo = tool('graph.js', [b, '--neighbours', 'a-old', '--type', 'supercedes', '--out', out]);
  assert(typo.code === 1 && typo.out.includes('supercedes'), `unknown edge type not refused (would read as "nothing")\n${tail(typo.out)}`);
});

test('weave.md: every reader the typed-edge read table names exists and mentions its edge', () => {
  const refs = path.join(ROOT, 'standalone', 'synaptic', 'references');
  const doc = fs.readFileSync(path.join(refs, 'weave.md'), 'utf8');
  const table = (doc.split('**Reading typed edges.**')[1] || '').split('**The status rule')[0];
  const rows = table.split('\n').filter((l) => /^\| `[a-z_]+` \|/.test(l));
  assert(rows.length >= 2, `read table not found or empty in weave.md (${rows.length} rows)`);
  for (const row of rows) {
    const edge = row.match(/^\| `([a-z_]+)` \|/)[1];
    const readers = [...row.split('|')[3].matchAll(/references\/([a-z-]+\.md)/g)].map((m) => m[1]);
    assert(readers.length, `${edge}: no reader named`);
    for (const r of readers) {
      assert(fs.existsSync(path.join(refs, r)), `${edge}: reader references/${r} does not exist`);
      assert(fs.readFileSync(path.join(refs, r), 'utf8').includes(edge), `${edge}: references/${r} never mentions it`);
    }
  }
});

test('install: the bootstrap stub is placed with the skill and the install prompt names no slash command', () => {
  const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8').replace(/\r/g, '');
  const stubs = ['.claude/commands/synaptic-init.md', '.github/prompts/synaptic-init.prompt.md'];
  const install = read('standalone', 'synaptic', 'references', 'package-install.md');
  assert(install.includes('references/command-discovery.md'), 'package-install.md does not point to the stub contract');
  const contract = read('standalone', 'synaptic', 'references', 'command-discovery.md');
  for (const [name, doc] of [['package-install.md', install], ['command-discovery.md', contract]]) {
    for (const stub of stubs) assert(doc.includes(stub), `${name} never names the bootstrap stub ${stub}`);
  }
  const init = read('standalone', 'synaptic', 'references', 'init.md');
  assert(/bootstrap stub/i.test(init), 'init.md never mentions the bootstrap stub it adopts');
  const prompt = (read('README.md').split('## Quickstart')[1] || '').match(/```text\n([\s\S]*?)\n```/);
  assert(prompt, 'README Quickstart install prompt not found');
  assert(/Synaptic's init/.test(prompt[1]), 'install prompt does not ask for Synaptic\'s init');
  assert(!/(^|[^\w/.])\/synaptic-/m.test(prompt[1]),'install prompt names a slash command that cannot exist before the install');
});

test('stub contract: descriptions are written as YAML double-quoted scalars', () => {
  const contract = fs.readFileSync(path.join(ROOT, 'standalone', 'synaptic', 'references', 'command-discovery.md'), 'utf8');
  assert(/description: "/.test(contract) && /double-quoted/.test(contract), 'command-discovery.md does not require a quoted description');
});

// --- export.js -----------------------------------------------------------------------------------
test('export.js: single-file export contains every brain file under a FILE header', () => {
  const b = validBrain();
  const out = path.join(tmp('export'), 'brain.md');
  const r = tool('export.js', [b, out]);
  assert(r.code === 0, `export.js exited ${r.code}\n${tail(r.out)}`);
  const md = fs.readFileSync(out, 'utf8');
  for (const rel of ['BRAIN.md', 'knowledge/INDEX.md', 'knowledge/alpha/node-one.md']) {
    assert(md.includes(`## FILE: ${rel}`), `missing "## FILE: ${rel}"`);
  }
});

test('export.js: --split writes the four section files, each with its own content', () => {
  const b = validBrain();
  write(b, 'registries/_index.md', '# Registries\n');      // the base brain has no registries/ or
  write(b, 'references/_index.md', '# References\n');      // references/, and empty sections are skipped
  const prefix = path.join(tmp('split'), 'brain');
  const r = tool('export.js', [b, prefix, '--split']);
  assert(r.code === 0, `export.js --split exited ${r.code}\n${tail(r.out)}`);
  for (const s of ['core', 'knowledge', 'registries', 'refs-harness']) {
    assert(fs.existsSync(`${prefix}-${s}.md`), `missing ${path.basename(prefix)}-${s}.md`);
  }
  assert(fs.readFileSync(`${prefix}-core.md`, 'utf8').includes('## FILE: BRAIN.md'), 'core split lacks BRAIN.md');
  assert(fs.readFileSync(`${prefix}-knowledge.md`, 'utf8').includes('## FILE: knowledge/alpha/node-one.md'), 'knowledge split lacks node-one');
  assert(fs.readFileSync(`${prefix}-registries.md`, 'utf8').includes('## FILE: registries/_index.md'), 'registries split lacks registries/_index.md');
});

test('export.js: --split skips (does not write) a section with no files, and still exits 0', () => {
  const b = validBrain();
  const prefix = path.join(tmp('split-empty'), 'brain');
  const r = tool('export.js', [b, prefix, '--split']);
  assert(r.code === 0, `export.js --split exited ${r.code}\n${tail(r.out)}`);
  assert(fs.existsSync(`${prefix}-core.md`) && fs.existsSync(`${prefix}-knowledge.md`), 'non-empty sections not written');
  assert(!fs.existsSync(`${prefix}-registries.md`), 'an empty registries section was written');
  assert(r.out.includes('Skipped'), `no "Skipped" notice for empty sections\n${tail(r.out)}`);
});

test('export.js: names the brain and never writes the path of its folder or of the output', () => {
  const named = validBrain();
  const unnamed = validBrain();   // its BRAIN.md has no frontmatter
  write(named, 'BRAIN.md', '---\nstandard: synaptic-core\nname: "River Club"\nscope: "project"\n---\n\n# River Club\n');
  for (const [b, expected] of [[named, '> Brain: River Club\n'], [unnamed, '> Brain: unnamed\n']]) {
    const dir = tmp('export-path');
    assert(tool('export.js', [b, path.join(dir, 'brain.md')]).code === 0, 'single export failed');
    assert(tool('export.js', [b, path.join(dir, 'part'), '--split']).code === 0, 'split export failed');
    for (const name of ['brain.md', 'part-core.md', 'part-knowledge.md']) {
      const md = fs.readFileSync(path.join(dir, name), 'utf8');
      assert(md.includes(expected), `${name} lacks "${expected.trim()}"\n${md.slice(0, 300)}`);
      for (const p of [b, path.dirname(b), dir]) assert(!md.includes(p), `${name} contains the path ${p}`);
    }
    assert(fs.readFileSync(path.join(dir, 'part-core.md'), 'utf8').startsWith('# Synaptic Brain Export — part-core.md\n'), 'split title is not the file name');
  }
});

// --- deploy.js: the harness writer ------------------------------------------------------------------
function project(withTemplatesHarness) {
  const p = tmp('project');
  const b = path.join(p, '.synaptic');
  copyDir(path.join(TEMPLATES, 'harness'), path.join(b, 'harness'));
  if (!withTemplatesHarness) {
    write(b, 'harness/conventions.md', '---\ntype: harness\n---\n\n- Prefer small, reviewable commits.\n');
    write(b, 'harness/guardrails.md', '---\ntype: harness\n---\n\n- Never commit secrets.\n');
  }
  write(p, 'AGENTS.md', '# My project\n\nUser-authored content that must survive.\n');
  return p;
}

test('deploy.js: refuses to deploy a harness that still has {{placeholders}}', () => {
  const p = project(true);
  const before = fs.readFileSync(path.join(p, 'AGENTS.md'), 'utf8');
  const r = tool('deploy.js', [p]);
  assert(r.code === 1, `deploy.js exited ${r.code}, expected 1\n${tail(r.out)}`);
  assert(r.out.includes('refusing to deploy'), `no refusal message\n${tail(r.out)}`);
  assert(fs.readFileSync(path.join(p, 'AGENTS.md'), 'utf8') === before, 'AGENTS.md was modified');
});

test('deploy.js: --dry-run writes nothing', () => {
  const p = project(false);
  const before = snapshot(p);
  const r = tool('deploy.js', [p, '--dry-run']);
  assert(r.code === 0, `deploy.js --dry-run exited ${r.code}\n${tail(r.out)}`);
  assert(snapshot(p) === before, 'files changed under --dry-run');
});

test('deploy.js: writes one marker block, keeps user content, backs up, and is idempotent', () => {
  const p = project(false);
  const agents = path.join(p, 'AGENTS.md');
  const original = fs.readFileSync(agents, 'utf8');
  let r = tool('deploy.js', [p]);
  assert(r.code === 0, `first deploy exited ${r.code}\n${tail(r.out)}`);
  const once = fs.readFileSync(agents, 'utf8');
  assert(once.includes('User-authored content that must survive.'), 'user content lost');
  assert(once.includes('Never commit secrets.'), 'guardrails not deployed');
  assert((once.match(/<!-- BEGIN:SYNAPTIC-RULES -->/g) || []).length === 1, 'not exactly one BEGIN marker');
  assert(fs.existsSync(`${agents}.bak`) && fs.readFileSync(`${agents}.bak`, 'utf8') === original, 'AGENTS.md.bak missing or not the original');
  r = tool('deploy.js', [p]);
  assert(r.code === 0, `second deploy exited ${r.code}\n${tail(r.out)}`);
  assert(fs.readFileSync(agents, 'utf8') === once, 'second deploy changed AGENTS.md (not idempotent)');
});

// --- vault-open.js ------------------------------------------------------------------------------------
test('vault-open.js: writes Obsidian config + OPEN-IN.md and never overwrites user config', () => {
  const b = validBrain();
  let r = tool('vault-open.js', [b]);
  assert(r.code === 0, `vault-open.js exited ${r.code}\n${tail(r.out)}`);
  const app = path.join(b, '.obsidian', 'app.json');
  assert(fs.existsSync(app), 'no .obsidian/app.json');
  assert(fs.existsSync(path.join(b, 'OPEN-IN.md')), 'no OPEN-IN.md');
  fs.writeFileSync(app, '{"userSetting": true}\n');
  r = tool('vault-open.js', [b]);
  assert(r.code === 0, `second vault-open.js exited ${r.code}\n${tail(r.out)}`);
  assert(fs.readFileSync(app, 'utf8') === '{"userSetting": true}\n', 'user .obsidian/app.json was overwritten');
});

// --- migrate.js -----------------------------------------------------------------------------------------
test('migrate.js: --dry-run detects a v0.3 brain and changes nothing', () => {
  const b = path.join(tmp('v03'), '.synaptic');
  write(b, 'BOOTSTRAP.md', '# Bootstrap\n');
  write(b, 'MANIFEST.md', '# Manifest\n');
  write(b, 'knowledge/_tree.yaml', 'nodes: []\n');
  write(b, 'knowledge/topic.md', '# Topic\n');
  write(b, 'inventory/people.md', '# People\n');
  const before = snapshot(b);
  const r = tool('migrate.js', [b, '--dry-run']);
  assert(r.code === 0, `migrate.js --dry-run exited ${r.code}\n${tail(r.out)}`);
  assert(r.out.includes('v0.3'), `did not detect v0.3\n${tail(r.out)}`);
  assert(snapshot(b) === before, 'files or directories changed under --dry-run');
  assert(!fs.existsSync(path.join(b, 'registries')) && !fs.existsSync(path.join(b, '_migration-staging')),
    'a v1 directory was created under --dry-run');
});


// Work-item portability and non-authoritative scratch (v1.7).
test('check.js: ignores playground scratch but still diagnoses ordinary task artifacts', () => {
  const b = validBrain();
  write(b, 'playgrounds/spike/scratch/raw.md', '[[missing-scratch-target]]');
  check(b, 0);
  write(b, 'playgrounds/spike/result.md', '[[missing-real-target]]');
  check(b, 1, ['missing-real-target']);
});
test('export.js: preserves tasks, proposal details and the work documents rows point at, in single and split exports', () => {
  const b = validBrain();
  write(b, 'tasks/INDEX.md', `# Task index\n\n${'| id | status | title | home | from | note | updated |\n|---|---|---|---|---|---|---|\n'}` +
    '| T1 | [ ] | Spike | playgrounds/spike/tasks.md | — |  | 2026-11-01 |\n');
  write(b, 'proposals/P1-example/details.md', '# Proposal detail');
  write(b, 'playgrounds/spike/tasks.md', '# Spike\n\nSPIKE-WORK-DOCUMENT\n');
  write(b, 'playgrounds/spike/scratch/raw.md', 'SCRATCH-MUST-NOT-EXPORT');
  const out = path.join(tmp('work-export'), 'brain.md');
  assert(tool('export.js', [b, out]).code === 0, 'single export failed');
  const text = fs.readFileSync(out, 'utf8');
  assert(text.includes('## FILE: tasks/INDEX.md') && text.includes('## FILE: proposals/P1-example/details.md'), 'work records lost');
  assert(text.includes('## FILE: playgrounds/spike/tasks.md') && text.includes('SPIKE-WORK-DOCUMENT'), 'work document not exported');
  assert(!text.includes('SCRATCH-MUST-NOT-EXPORT'), 'scratch leaked');
  const prefix = path.join(tmp('work-split'), 'brain');
  assert(tool('export.js', [b, prefix, '--split']).code === 0, 'split export failed');
  const split = fs.readFileSync(prefix + '-refs-harness.md', 'utf8');
  assert(split.includes('## FILE: tasks/INDEX.md') && split.includes('## FILE: proposals/P1-example/details.md'), 'split lost work records');
  assert(split.includes('## FILE: playgrounds/spike/tasks.md'), 'split lost the work document');
});

// The record survives close: a closed playground lives under playgrounds/archive/<year>/<id>/.
function closedWorkBrain() {
  const b = validBrain();
  write(b, 'tasks/INDEX.md', `# Tasks\n\n${TASK_HEAD}` + [
    '| T1 | [ ] | Live work | playgrounds/live/tasks.md | — |  | 2026-11-01 |',
    '| T2 | [x] | Closed work | playgrounds/archive/2026/t2-done/tasks.md | — | [[node-one]] updated | 2026-11-03 |',
    '| T3 | [ ] | Upstream work | odd/tasks/search-filters.md | — |  | 2026-11-01 |',
    '| T4 | [x] | Burned long ago | playgrounds/burned/tasks.md | — | [[node-two]] written | 2026-09-01 |',
    '| T5 | [ ] | Moved from an old journal | playgrounds/legacy/ | — |  | 2026-11-01 |',
  ].join('\n') + '\n');
  write(b, 'playgrounds/legacy/notes.md', '# Legacy notes\n');
  write(b, 'playgrounds/live/tasks.md', '# Live\n\nLIVE-DOCUMENT\n');
  write(b, 'playgrounds/archive/2026/t2-done/tasks.md', '# Closed\n\nCLOSED-DOCUMENT\n');
  write(b, 'playgrounds/archive/2026/t2-done/scratch/plot.png', 'ASSET-MUST-NOT-EXPORT');
  return b;
}

test('export.js: one open and one closed work item export both documents; external and dead homes are referenced, not included', () => {
  const b = closedWorkBrain();
  const out = path.join(tmp('closed-export'), 'brain.md');
  const r = tool('export.js', [b, out]);
  assert(r.code === 0, `export.js exited ${r.code}\n${tail(r.out)}`);
  const text = fs.readFileSync(out, 'utf8');
  for (const s of ['## FILE: playgrounds/live/tasks.md', 'LIVE-DOCUMENT',
    '## FILE: playgrounds/archive/2026/t2-done/tasks.md', 'CLOSED-DOCUMENT']) assert(text.includes(s), `export lacks: ${s}`);
  assert(!text.includes('ASSET-MUST-NOT-EXPORT'), 'an archived asset was exported');
  assert(/referenced, not included[\s\S]*T3[^\n]*odd\/tasks\/search-filters\.md[^\n]*external/.test(text), 'external home not listed');
  assert(/referenced, not included[\s\S]*T4[^\n]*playgrounds\/burned\/tasks\.md[^\n]*does not resolve/.test(text), 'dead home not listed');
  assert(/referenced, not included[\s\S]*T5[^\n]*playgrounds\/legacy\/[^\n]*no tasks\.md/.test(text), 'folder home without tasks.md misreported');
});

test('export.js and check.js: a home that climbs out of the brain is never embedded and is an error', () => {
  const b = validBrain();
  const ws = path.dirname(b);
  write(ws, 'outside-secret.md', 'OUTSIDE-MUST-NOT-EXPORT\n');
  write(b, 'tasks/INDEX.md', `# Tasks\n\n${TASK_HEAD}` + [
    '| T1 | [ ] | Escaping home | playgrounds/../../outside-secret.md | — |  | 2026-11-01 |',
    '| T2 | [ ] | Dash home | - | — |  | 2026-11-01 |',
  ].join('\n') + '\n');
  const out = path.join(tmp('escape-export'), 'brain.md');
  assert(tool('export.js', [b, out]).code === 0, 'export failed');
  const text = fs.readFileSync(out, 'utf8');
  assert(!text.includes('OUTSIDE-MUST-NOT-EXPORT'), 'a file outside the brain was embedded');
  assert(/T1[^\n]*outside the brain/.test(text), 'escaping home not listed as outside the brain');
  assert(!/T2[^\n]*`-`/.test(text), 'a "-" home was listed as a document');
  check(b, 1, ['home leaves the brain: playgrounds/../../outside-secret.md']);
});

test('export.js: a work document that is a symlink to a file outside the brain is not embedded', () => {
  const b = validBrain();
  const secret = write(path.dirname(b), 'outside-secret.md', 'OUTSIDE-MUST-NOT-EXPORT\n');
  fs.mkdirSync(path.join(b, 'playgrounds', 'linked'), { recursive: true });
  try { fs.symlinkSync(secret, path.join(b, 'playgrounds', 'linked', 'tasks.md')); }
  catch (e) { info(`symlinks unavailable (${e.code}): symlinked home not tested`); return; }
  write(b, 'tasks/INDEX.md', `# Tasks\n\n${TASK_HEAD}| T1 | [ ] | Linked | playgrounds/linked/tasks.md | — |  | 2026-11-01 |\n`);
  const out = path.join(tmp('symlink-export'), 'brain.md');
  assert(tool('export.js', [b, out]).code === 0, 'export failed');
  const text = fs.readFileSync(out, 'utf8');
  assert(!text.includes('OUTSIDE-MUST-NOT-EXPORT'), 'a symlinked file outside the brain was embedded');
  assert(/T1[^\n]*outside the brain/.test(text), 'symlinked home not listed as outside the brain');
});

test('check.js: a closed row homed under playgrounds/archive/ resolves; one still in a live playground warns', () => {
  const b = closedWorkBrain();
  let r = check(b, 0);
  assert(!r.out.includes('t2-done'), `archived home reported\n${tail(r.out)}`);
  write(b, 'tasks/INDEX.md', `# Tasks\n\n${TASK_HEAD}| T1 | [x] | Closed, not moved | playgrounds/live/tasks.md | — | [[node-one]] updated | 2026-11-03 |\n`);
  r = check(b, 0, ['closed task still homed in a live playground: playgrounds/live/tasks.md']);
});

test('check.js: a dead wikilink inside an archived work record is history, not an error; a live one still is', () => {
  const b = closedWorkBrain();
  write(b, 'playgrounds/archive/2026/t2-done/tasks.md', '# Closed\n\nDistilled into [[node-renamed-later]].\n');
  check(b, 0);
  write(b, 'playgrounds/live/tasks.md', '# Live\n\nSee [[node-renamed-later]].\n');
  check(b, 1, ['broken wikilink: [[node-renamed-later]]']);
});

test('templates/playgrounds/.gitignore: an asset in an archived playground\'s scratch/ is ignored, its document is not', () => {
  if (spawnSync('git', ['--version']).status !== 0) { info('git not available: archive ignore rule not tested'); return; }
  const ws = tmp('archive-ignore');
  copyDir(path.join(TEMPLATES, 'playgrounds'), path.join(ws, 'playgrounds'));
  for (const f of ['playgrounds/archive/2026/t2-done/scratch/plot.png', 'playgrounds/archive/2026/t2-done/tasks.md',
    'playgrounds/archive/2026/t2-done/result.md', 'playgrounds/live/scratch/raw.csv']) write(ws, f, 'x');
  assert(spawnSync('git', ['init', '-q'], { cwd: ws }).status === 0, 'git init failed');
  const ignored = (f) => spawnSync('git', ['check-ignore', '-q', f], { cwd: ws }).status === 0;
  assert(ignored('playgrounds/archive/2026/t2-done/scratch/plot.png'), 'archived scratch asset is not ignored');
  assert(ignored('playgrounds/live/scratch/raw.csv'), 'live scratch is no longer ignored');
  assert(!ignored('playgrounds/archive/2026/t2-done/tasks.md'), 'archived work document is ignored');
  assert(!ignored('playgrounds/archive/2026/t2-done/result.md'), 'archived artifact is ignored');
});

// --- check.js: work items (tasks/INDEX.md, proposals/INDEX.md) --------------------------------------
const PROMOTION = path.join(ROOT, 'tests', 'capture-floor', 'fixtures', 'promotion');
const UPSTREAM_DOC = path.join(ROOT, 'tests', 'fixtures', 'external-home', 'odd', 'tasks', 'search-filters.md');
function summary(out) {
  const m = out.match(/Summary: (\d+) error\(s\), (\d+) warning\(s\)/);
  assert(m, `no summary line\n${tail(out)}`);
  return { errors: Number(m[1]), warnings: Number(m[2]) };
}
// validBrain() plus a sound pair of indexes: every row kind the contract allows, 0 errors, 0 warnings.
function workBrain(taskRows, proposalRows) {
  const b = validBrain();
  write(b, 'playgrounds/t2-spike/tasks.md', '# Spike\n\n## Log\n\n- L1 [2026-11-01] "start"\n');
  write(b, 'tasks/INDEX.md', `# Tasks\n\n${TASK_HEAD}${(taskRows || [
    '| T1 | [ ] | Small fix | inline | — |  | 2026-11-01 |',
    '| T2 | [ ] | Spike | playgrounds/t2-spike/tasks.md | — |  | 2026-11-01 |',
    '| T3 | [x] | Done thing | inline | P1 | README.md, link fixed | 2026-11-02 |',
    '| T4 | [-] | Dropped thing | inline | — | owner dropped it | 2026-11-02 |',
  ]).join('\n')}\n`);
  write(b, 'proposals/INDEX.md', `# Proposals\n\n${PROP_HEAD}${(proposalRows || [
    '| P1 | [x] | Done thing | session 2026-11-01 | T3 | promoted to T3 | 2026-11-02 |',
    '| P2 | [ ] | Maybe later | session 2026-11-01 | — |  | 2026-11-01 |',
  ]).join('\n')}\n`);
  return b;
}

test('check.js: a sound task and proposal index adds no error and no warning', () => {
  const r = check(workBrain(), 0);
  const s = summary(r.out);
  assert(s.errors === 0 && s.warnings === 0, `expected 0/0, got ${s.errors}/${s.warnings}\n${tail(r.out)}`);
});

test('check.js: the read-only promotion fixture passes the work-item check', () => {
  const b = validBrain();
  copyDir(PROMOTION, b);
  const r = check(b, 0);
  assert(summary(r.out).errors === 0, `promotion fixture reported errors\n${tail(r.out)}`);
});

test('check.js: broken open home, unproven [x], duplicate id and invalid status are four distinct errors', () => {
  const b = workBrain([
    '| T1 | [ ] | Open, home gone | playgrounds/no-such-spike/tasks.md | — |  | 2026-11-01 |',
    '| T2 | [x] | Done, no proof | inline | — |  | 2026-11-01 |',
    '| T3 | [ ] | First T3 | inline | — |  | 2026-11-01 |',
    '| T3 | [ ] | Second T3 | inline | — |  | 2026-11-01 |',
    '| T4 | [?] | Bad status | inline | — |  | 2026-11-01 |',
  ], ['| P1 | [ ] | Maybe | session 2026-11-01 | — |  | 2026-11-01 |']);
  const r = check(b, 1, [
    'open task home does not resolve: playgrounds/no-such-spike/tasks.md',
    'done without proof',
    'duplicate id: T3',
    'invalid status "[?]"',
  ]);
  const s = summary(r.out);
  assert(s.errors === 4, `expected exactly 4 errors, got ${s.errors}\n${tail(r.out)}`);
});

test('check.js: a closed row whose home is gone is one warning, exit 0', () => {
  const b = workBrain([
    '| T1 | [x] | Burned playground | playgrounds/burned/tasks.md | — | result recorded in [[node-one]] | 2026-10-01 |',
  ], ['| P1 | [ ] | Maybe | session 2026-11-01 | — |  | 2026-11-01 |']);
  const r = check(b, 0, ['closed task home does not resolve: playgrounds/burned/tasks.md']);
  const s = summary(r.out);
  assert(s.errors === 0 && s.warnings === 1, `expected 0/1, got ${s.errors}/${s.warnings}\n${tail(r.out)}`);
});

test('check.js: an unmodified upstream-shaped feature document as an external home is "unverified", not an error', () => {
  const b = workBrain([
    '| T1 | [ ] | Search filters | odd/tasks/search-filters.md | — |  | 2026-11-01 |',
  ], ['| P1 | [ ] | Maybe | session 2026-11-01 | — |  | 2026-11-01 |']);
  const ws = path.dirname(b);
  write(ws, 'odd/tasks/search-filters.md', fs.readFileSync(UPSTREAM_DOC, 'utf8'));
  const r = check(b, 0, ['unverified', 'odd/tasks/search-filters.md']);
  const s = summary(r.out);
  assert(s.errors === 0 && s.warnings === 0, `expected 0/0, got ${s.errors}/${s.warnings}\n${tail(r.out)}`);
});

test('check.js: the external-owner worked example row in consolidate.md is unverified, not an error', () => {
  const doc = fs.readFileSync(path.join(ROOT, 'standalone', 'synaptic', 'references', 'consolidate.md'), 'utf8');
  const row = (doc.match(/`(\| T12 \|[^`]*)`/) || [])[1];
  assert(row, 'worked example row not found in consolidate.md');
  const b = workBrain([row], ['| P1 | [ ] | Maybe | session 2026-11-01 | — |  | 2026-11-01 |']);
  write(path.dirname(b), 'odd/tasks/search-filters.md', fs.readFileSync(UPSTREAM_DOC, 'utf8'));
  const r = check(b, 0, ['unverified', 'external home odd/tasks/search-filters.md']);
  assert(summary(r.out).errors === 0, `worked example row reported errors\n${tail(r.out)}`);
});

test('check.js: rows appended after the table and missing indexes are tolerated', () => {
  const b = validBrain();
  write(b, 'tasks/INDEX.md', `# Tasks\r\n\r\n${TASK_HEAD.replace(/\n/g, '\r\n')}| T1 | [ ] | One | inline | — |  | 2026-11-01 |\r\n\r\nA note someone appended.\r\n`);
  const r = check(b, 0);
  assert(summary(r.out).errors === 0, `CRLF index or trailing prose reported errors\n${tail(r.out)}`);
});

// The provenance cases tests/capture-floor/run.sh checks with awk, now also enforced by check.js.
for (const [label, tasks, proposals, expect] of [
  ['an id that is not T<n>', ['| X1 | [ ] | Bad id | inline | — |  | 2026-11-01 |'], null, 'id "X1" is not T<n>'],
  ['an updated that is not YYYY-MM-DD', ['| T1 | [ ] | Bad date | inline | — |  | yesterday |'], null, 'updated "yesterday" is not YYYY-MM-DD'],
  ['[-] without a reason', ['| T1 | [-] | Dropped | inline | — |  | 2026-11-01 |'], null, 'dropped without a reason'],
  ['a promoted proposal that is not [x]', null,
    ['| P1 | [ ] | Done thing | session 2026-11-01 | T3 |  | 2026-11-02 |'], 'promoted to T3 but not [x]'],
  ['a promoted proposal whose note does not cite its task', null,
    ['| P1 | [x] | Done thing | session 2026-11-01 | T3 | promoted | 2026-11-02 |'], 'note does not cite T3'],
  ['a proposal to a task that does not name it back', null,
    ['| P1 | [x] | Done thing | session 2026-11-01 | T3 | promoted to T3 | 2026-11-02 |',
      '| P2 | [x] | Other | session 2026-11-01 | T1 | promoted to T1 | 2026-11-02 |'], 'P2 names T1, but T1 is not from P2'],
  ['a task from a proposal that does not name it', [
    '| T1 | [ ] | Small fix | inline | P2 |  | 2026-11-01 |',
    '| T3 | [x] | Done thing | inline | P1 | README.md, link fixed | 2026-11-02 |'], null, 'T1 is from P2, but P2 does not name T1'],
  ['a promoted task homed in another proposal\'s folder', [
    '| T3 | [x] | Done thing | proposals/P2-other/ | P1 | README.md, link fixed | 2026-11-02 |'], null, 'home is another proposal\'s folder'],
]) {
  test(`check.js: work items - ${label} is an error`, () => {
    const b = workBrain(tasks, proposals);
    write(b, 'proposals/P2-other/details.md', '# Other\n');
    check(b, 1, [expect]);
  });
}

// --- node stores and link modes ------------------------------------------------------------------------
// A store is a folder whose INDEX.md frontmatter declares `synaptic: store`: no BRAIN.md, nodes anywhere
// under it, Markdown links as edges. Every case below is storeFixture() plus one mutation.
function storeFixture(manifest) {
  const repo = tmp('store');
  const s = path.join(repo, 'lib');
  write(s, 'INDEX.md', ['---', ...(manifest || ['synaptic: store', 'links: markdown', 'exclude: [payloads]']), '---',
    '# Library', '', '- [Alpha](techniques/alpha.md)', '- [Beta](techniques/beta.md)', '- [Gamma](styles/gamma.md)', ''].join('\n'));
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md).'));
  write(s, 'techniques/beta.md', node('Beta', 'See [gamma](../styles/gamma.md#rules).'));
  write(s, 'styles/gamma.md', node('Gamma', 'See [alpha](../techniques/alpha.md "Alpha").'));
  write(s, 'payloads/raw.md', '# Raw payload\n\nNo frontmatter, and [a dead link](nowhere.md).\n');
  write(repo, 'tools/x/README.md', '# Tool\n');
  return s;
}
const readiness = (out, label) => {
  const m = out.match(new RegExp(`${label}\\s*: (\\d+)`));
  return m ? Number(m[1]) : NaN;
};

test('check.js: a brain with explicit default keys prints byte-identical output to one without them', () => {
  const plain = validBrain();
  write(plain, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]] and [a dead link](missing.md).'));
  const keyed = path.join(tmp('keyed'), '.synaptic');
  copyDir(plain, keyed);
  write(keyed, 'BRAIN.md', '---\nlinks: wikilink\nexclude: []\n---\n# CI fixture brain\n\nA minimal valid brain built by tests/tools.test.js.\n');
  const a = check(plain, 0);
  const b = check(keyed, 0);
  assert(a.out === b.out, `outputs differ:\n${a.out}\n---\n${b.out}`);
  assert(!/nodes in store/.test(a.out), 'a plain brain printed a store line');
});

test('check.js: a store with Markdown links and an excluded payload passes with 3 nodes', () => {
  const r = check(storeFixture(), 0, ['3 nodes in store `lib`']);
  assert(readiness(r.out, 'Edges') === 3, `expected 3 edges\n${tail(r.out)}`);
  assert(readiness(r.out, 'MOC-reachable') === 3, `expected 3 MOC-reachable\n${tail(r.out)}`);
});

test('check.js: a store with 0 nodes is an error', () => {
  const s = path.join(tmp('empty-store'), 'lib');
  write(s, 'INDEX.md', '---\nsynaptic: store\nlinks: markdown\n---\n# Empty\n');
  check(s, 1, ['store has no nodes']);
});

test('check.js: a brain with 0 nodes gets no new error', () => {
  const b = path.join(tmp('empty-brain'), '.synaptic');
  write(b, 'BRAIN.md', '# Empty brain\n');
  write(b, 'knowledge/INDEX.md', '# Index\n');
  const r = check(b, 0, ['Nodes            : 0']);
  assert(!/no nodes/.test(r.out), `a 0-node brain reported a node-count finding\n${tail(r.out)}`);
});

test('check.js: Markdown links - a broken relative link is an error; URLs, anchors and existing out-of-root files are not', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md), [site](https://example.com/x.md), [top](#top), ' +
    '[mail](mailto:a@example.com), [tool](../../tools/x/README.md) and [gone](gone/missing.md).'));
  const r = check(s, 1, ['broken Markdown link: gone/missing.md']);
  assert((r.out.match(/broken Markdown link/g) || []).length === 1, `expected exactly one broken link\n${tail(r.out)}`);
  const { buildBrainGraph } = require(path.join(TOOLS, 'lib', 'brain-graph.js'));
  const { resolveManifest } = require(path.join(TOOLS, 'lib', 'brain-manifest.js'));
  const g = buildBrainGraph(s, resolveManifest(s));
  assert(g.nodeCount === 3 && g.edgeCount === 3, `out-of-root link became an edge: ${JSON.stringify(g.edgeList)}`);
});

test('check.js: Markdown links - a node missing from the hub is an orphan; listed, it is covered and its edge counts', () => {
  const s = storeFixture();
  write(s, 'styles/delta.md', node('Delta', 'See [gamma](gamma.md).'));
  check(s, 1, ['node "delta" not referenced']);
  const idx = fs.readFileSync(path.join(s, 'INDEX.md'), 'utf8');
  write(s, 'INDEX.md', `${idx}- [Delta](styles/delta.md)\n`);
  const r = check(s, 0, ['4 nodes in store `lib`']);
  assert(readiness(r.out, 'Edges') === 4 && readiness(r.out, 'MOC-reachable') === 4, `delta not counted\n${tail(r.out)}`);
});

test('check.js: a payload .md without frontmatter is an error without exclude and clean with it', () => {
  check(storeFixture(['synaptic: store', 'links: markdown']), 1, ['missing frontmatter']);
  check(storeFixture(['synaptic: store', 'links: markdown', 'exclude:', '  - payloads/']), 0);
});

test('check.js: evidence outside the declared levels warns; evidence with no levels warns "undeclared"', () => {
  const ev = (level) => node('Alpha', 'See [beta](beta.md).', [
    'description: Alpha', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', `evidence: ${level}`]);
  const declared = storeFixture(['synaptic: store', 'links: markdown', 'exclude: [payloads]', 'evidence_levels: [candidate, reproduced, validated]']);
  write(declared, 'techniques/alpha.md', ev('proven'));
  check(declared, 0, ['frontmatter "evidence" is "proven"']);
  write(declared, 'techniques/alpha.md', ev('reproduced'));
  const clean = check(declared, 0);
  assert(!/evidence/.test(clean.out), `a declared level warned\n${tail(clean.out)}`);
  const undeclared = storeFixture();
  write(undeclared, 'techniques/alpha.md', ev('candidate'));
  check(undeclared, 0, ['undeclared']);
});

test('check.js: a folder with neither BRAIN.md nor a store manifest keeps the "BRAIN.md is missing" error', () => {
  const s = storeFixture(['description: just an index']);
  check(s, 1, ['BRAIN.md is missing']);
});

test('check.js: a library adopted only by adding BRAIN.md and an empty knowledge/INDEX.md reports 0 nodes (why that path is rejected)', () => {
  const s = storeFixture(['description: library hub']);
  write(s, 'BRAIN.md', '# Stub brain\n');
  write(s, 'knowledge/INDEX.md', '# Index\n');
  check(s, 0, ['Nodes            : 0']);
});

// --- mounts: a brain that declares a node store read-only (contract §8) ---------------------------
/** A repository (marked by .git) holding a brain and the store `lib`, which the brain mounts. */
function mountFixture({ mounts = '[../lib]', links = 'both', hub = '- [Library](../../lib/INDEX.md)\n', body = 'See [[lib/techniques/alpha]].' } = {}) {
  const repo = tmp('mount-repo');
  fs.mkdirSync(path.join(repo, '.git'));
  const lib = path.join(repo, 'lib');
  copyDir(storeFixture(), lib);
  const b = path.join(repo, '.synaptic');
  copyDir(validBrain(), b);
  write(b, 'BRAIN.md', `---\nlinks: ${links}\nmounts: ${mounts}\n---\n# Brain with a mount\n`);
  write(b, 'knowledge/INDEX.md', fs.readFileSync(path.join(b, 'knowledge', 'INDEX.md'), 'utf8') + hub);
  write(b, 'knowledge/alpha/node-one.md', node('Node one', `Relates to [[node-two]]. ${body}`));
  return { repo, lib, b };
}
function mountGraph(b) {
  const { buildBrainGraph } = require(path.join(TOOLS, 'lib', 'brain-graph.js'));
  const { resolveManifest } = require(path.join(TOOLS, 'lib', 'brain-manifest.js'));
  return buildBrainGraph(b, resolveManifest(b));
}

test('mounts: links into a mount resolve, count apart from the brain, and change nothing in the store', () => {
  const { lib, b } = mountFixture({ body: 'See [[lib/techniques/alpha]] and [beta](../../../lib/techniques/beta.md).' });
  const before = snapshot(lib);
  const r = check(b, 0, ['3 nodes in mount `lib`, 2 link(s) into it from this brain']);
  assert(readiness(r.out, 'Nodes') === 2 && readiness(r.out, 'Edges') === 1, `mount nodes leaked into the brain's numbers\n${tail(r.out)}`);
  assert(snapshot(lib) === before, 'check.js wrote into the mount');
  const ends = mountGraph(b).mountEdges.map(e => `${e.from}>${e.to}:${e.type}`).sort();
  assert(JSON.stringify(ends) === JSON.stringify(['node-one>lib/techniques/alpha:wikilink', 'node-one>lib/techniques/beta:wikilink']), JSON.stringify(ends));
});

test('mounts: wikilink mode needs no Markdown link; the hub may use [[<mount>/INDEX]]', () => {
  const { b } = mountFixture({ links: 'wikilink', hub: '- [[lib/INDEX|Library]]\n' });
  check(b, 0, ['3 nodes in mount `lib`, 1 link(s) into it']);
});

test('mounts: a bare [[stem]] never reaches a mount, and a qualified link never lands on an own node of that name', () => {
  const bare = mountFixture({ body: 'See [[alpha]].' });
  fs.renameSync(path.join(bare.b, 'knowledge', 'alpha'), path.join(bare.b, 'knowledge', 'area'));
  write(bare.b, 'knowledge/INDEX.md', fs.readFileSync(path.join(bare.b, 'knowledge', 'INDEX.md'), 'utf8').replace(/alpha\/_index/g, 'area/_index'));
  check(bare.b, 1, ['broken wikilink: [[alpha]]']);
  const same = mountFixture({ body: 'See [[lib/techniques/node-two]].' });
  check(same.b, 1, ['broken wikilink: [[lib/techniques/node-two]]']);
  const g = mountGraph(same.b);
  assert(g.unresolvedCount === 1 && g.mountEdges.length === 0, `unresolved ${g.unresolvedCount}`);
});

test('mounts: a wrong-case or climbing path into a mount is broken', () => {
  check(mountFixture({ body: 'See [[lib/techniques/Alpha]].' }).b, 1, ['broken wikilink: [[lib/techniques/Alpha]]']);
  check(mountFixture({ body: 'See [[lib/../lib/techniques/alpha]].' }).b, 1, ['broken wikilink: [[lib/../lib/techniques/alpha]]']);
});

test('mounts: an own node may supersede a mounted one; the edge counts and nothing asks to archive it', () => {
  const { b } = mountFixture({ body: '' });
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]].', [
    'description: Node one', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', 'supersedes:', '  - "[[lib/techniques/alpha]]"']));
  const r = check(b, 0, ['0 error(s), 0 warning(s)', '1 link(s) into it']);
  assert(!/archive/i.test(r.out), tail(r.out));
  assert(mountGraph(b).mountEdges[0].type === 'supersedes', 'typed edge lost its type');
});

test('mounts: missing, unmarked, outside the repository, absolute or inside the brain are errors', () => {
  check(mountFixture({ mounts: '[../nowhere]' }).b, 1, ['mount "../nowhere": folder not found']);
  const plain = mountFixture({ mounts: '[../docs]' });
  write(plain.repo, 'docs/INDEX.md', '# Just docs\n');
  check(plain.b, 1, ['mount "../docs": not a node store']);
  const out = mountFixture();
  const other = path.basename(tmp('mount-outside'));
  copyDir(out.lib, path.join(path.dirname(out.repo), other, 'lib'));
  write(out.b, 'BRAIN.md', `---\nlinks: both\nmounts: [../../${other}/lib]\n---\n# Brain\n`);
  check(out.b, 1, ['outside the repository']);
  check(mountFixture({ mounts: `["${path.resolve('/lib')}"]` }).b, 1, ['must be relative']);
  const inside = mountFixture({ mounts: '[lib]' });
  copyDir(inside.lib, path.join(inside.b, 'lib'));
  check(inside.b, 1, ['overlaps the brain']);
  check(mountFixture({ mounts: '[../LIB]' }).b, 1, ['mount "../LIB"']);
});

test('mounts: two brains that mount each other are refused, without a loop', () => {
  const { repo, b } = mountFixture({ mounts: '[../other]' });
  copyDir(b, path.join(repo, 'other'));
  write(repo, 'other/BRAIN.md', '---\nmounts: [../.synaptic]\n---\n# Other brain\n');
  check(b, 1, ['mount "../other": not a node store']);
});

test('mounts: a symlink cannot bring a folder from outside the repository', () => {
  if (process.platform === 'win32') return; // creating a symlink needs a privilege there
  const { repo, lib, b } = mountFixture({ mounts: '[../linked]' });
  const away = path.join(tmp('mount-away'), 'linked');
  copyDir(lib, away);
  fs.symlinkSync(away, path.join(repo, 'linked'));
  check(b, 1, ['outside the repository']);
});

test('mounts: two mounts with one name, or a mount named like a cluster, are errors', () => {
  const twice = mountFixture({ mounts: '[../lib, ../vendor/lib]' });
  copyDir(twice.lib, path.join(twice.repo, 'vendor', 'lib'));
  check(twice.b, 1, ['mount "../vendor/lib": the name "lib" is already taken']);
  const cluster = mountFixture({ mounts: '[../alpha]' });
  copyDir(cluster.lib, path.join(cluster.repo, 'alpha'));
  check(cluster.b, 1, ['mount "../alpha": the name "alpha" is already taken']);
});

test('mounts: the hub must link each mount, and only a brain may declare one', () => {
  check(mountFixture({ hub: '' }).b, 1, ['mount `lib` is not linked from knowledge/INDEX.md']);
  check(storeFixture(['synaptic: store', 'links: markdown', 'exclude: [payloads]', 'mounts: [../x]']), 1, ['mounts belongs in a BRAIN.md']);
});

test('mounts: a defect inside the mount is its owner\'s; --deep reports it, in either argument order', () => {
  const { lib, b } = mountFixture();
  write(lib, 'styles/gamma.md', node('Gamma', 'See [gone](missing.md).'));
  const r = check(b, 0);
  assert(!/missing\.md/.test(r.out), tail(r.out));
  for (const args of [[b, '--deep'], ['--deep', b]]) {
    const deep = tool('check.js', args);
    assert(deep.code === 1 && deep.out.includes('broken Markdown link: missing.md') && /Summary: 0 error\(s\), 0 warning\(s\), 1 mount failed\s*$/.test(deep.out), tail(deep.out));
  }
});

test('mounts: a store with only warnings passes --deep, however long its report is', () => {
  const { lib, b } = mountFixture();
  const old = ['description: Old', 'type: concept', 'status: active', 'updated: 2020-01-01', 'tags: [ci]'];
  const long = 'x'.repeat(180);
  let hub = fs.readFileSync(path.join(lib, 'INDEX.md'), 'utf8');
  const links = [];
  for (let i = 0; i < 40; i++) links.push(`[l${i}](/${long}/${i})`);
  for (let i = 0; i < 150; i++) { write(lib, `old/n${i}.md`, node('Old', links.join(' '), old)); hub += `- [n${i}](old/n${i}.md)\n`; }
  write(lib, 'INDEX.md', hub);
  const deep = spawnSync(process.execPath, [path.join(TOOLS, 'check.js'), b, '--deep'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert(deep.stdout.length > 1024 * 1024, `the report is too short to prove anything: ${deep.stdout.length}`);
  assert(deep.status === 0, tail(deep.stdout));
});

test('mounts: without git, a mount must stay inside the folder that holds the brain', () => {
  const near = mountFixture();
  fs.rmSync(path.join(near.repo, '.git'), { recursive: true });
  check(near.b, 0, ['3 nodes in mount `lib`']);
  const far = mountFixture({ mounts: '[../../lib]' });
  fs.rmSync(path.join(far.repo, '.git'), { recursive: true });
  const nested = path.join(far.repo, 'project');
  copyDir(far.b, path.join(nested, '.synaptic'));
  check(path.join(nested, '.synaptic'), 1, ['outside the repository']);
});

test('mounts: without mounts, --deep and an empty key print the same bytes', () => {
  const b = validBrain();
  const plain = check(b, 0).out;
  assert(tool('check.js', [b, '--deep']).out === plain, '--deep changed a brain without mounts');
  write(b, 'BRAIN.md', `---\nmounts: []\n---\n${fs.readFileSync(path.join(b, 'BRAIN.md'), 'utf8')}`);
  assert(check(b, 0).out === plain, 'an empty mounts key changed the output');
});

test('check.js: a folder with BRAIN.md and an INDEX.md declaring a store is an error', () => {
  const s = storeFixture();
  write(s, 'BRAIN.md', '# Stray brain\n');
  check(s, 1, ['a store must not carry BRAIN.md']);
});

test('check.js: an invalid links value is an error', () => {
  check(storeFixture(['synaptic: store', 'links: html', 'exclude: [payloads]']), 1, ['invalid links value "html"']);
});

test('check.js: a root-absolute Markdown link warns and is not checked', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md) and [root](/x.md).'));
  check(s, 0, ['root-absolute Markdown link not checked: /x.md']);
});

test('check.js: an image link to a missing file is an error; to an existing file, it is not an edge', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md). ![shot](img/shot.png)'));
  check(s, 1, ['broken Markdown link: img/shot.png']);
  write(s, 'techniques/img/shot.png', 'png');
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md). ![shot](img/shot.png) ![g](../styles/gamma.md)'));
  const r = check(s, 0);
  assert(readiness(r.out, 'Edges') === 3, `an image became an edge\n${tail(r.out)}`);
});

test('check.js: a typed edge written as a relative path counts as an edge in markdown mode', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md).', [
    'description: Alpha', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', 'supersedes: ../styles/gamma.md']));
  const { buildBrainGraph } = require(path.join(TOOLS, 'lib', 'brain-graph.js'));
  const { resolveManifest } = require(path.join(TOOLS, 'lib', 'brain-manifest.js'));
  const g = buildBrainGraph(s, resolveManifest(s));
  assert(g.edges.some((e) => e.from === 'alpha' && e.to === 'gamma' && e.type === 'supersedes'),
    `typed path edge missing: ${JSON.stringify(g.edges)}`);
  const r = check(s, 0);
  assert(readiness(r.out, 'Edges') === 3, `check.js disagrees with brain-graph\n${tail(r.out)}`);
  write(s, 'techniques/alpha.md', node('Alpha', 'No body links.', [
    'description: Alpha', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', 'supersedes: [../styles/gone.md]']));
  check(s, 1, ['broken typed edge: ../styles/gone.md']);
});

test('check.js: a store does not inherit brain-layout skips: templates/ and audits/ hold nodes', () => {
  const s = storeFixture();
  write(s, 'templates/tpl.md', node('Template node', 'See [alpha](../techniques/alpha.md).'));
  write(s, 'audits/2026-old.md', node('Audit', 'See [gone](gone.md).'));
  const r = check(s, 1, ['node "tpl" not referenced', 'broken Markdown link: gone.md']);
  assert(r.out.includes('5 nodes in store `lib`'), `templates/ or audits/ skipped\n${tail(r.out)}`);
});

test('check.js: a brain may set links, exclude and evidence_levels in BRAIN.md', () => {
  const b = validBrain();
  write(b, 'BRAIN.md', '---\nlinks: both\nexclude: [alpha/payload]\nevidence_levels: [low, high]\n---\n# CI fixture brain\n');
  write(b, 'knowledge/alpha/_index.md', '# Alpha\n\n- [[node-one]]\n- [Node two](node-two.md)\n- [Node three](node-three.md)\n');
  write(b, 'knowledge/alpha/node-two.md', node('Node two', 'No links.', [
    'description: Node two', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', 'evidence: high']));
  write(b, 'knowledge/alpha/node-three.md', node('Node three', 'See [one](node-one.md) and [[node-two]].'));
  write(b, 'knowledge/alpha/payload/raw.md', '# Raw\n');
  const r = check(b, 0);
  assert(readiness(r.out, 'Edges') === 3 && readiness(r.out, 'MOC-reachable') === 3, `brain keys ignored\n${tail(r.out)}`);
  assert(!/evidence|nodes in store/.test(r.out), `unexpected output\n${tail(r.out)}`);
});

test('check.js: in wikilink mode Markdown links stay invisible; in markdown mode wikilinks are not parsed', () => {
  const b = validBrain();
  write(b, 'knowledge/alpha/node-one.md', node('Node one', 'Relates to [[node-two]] and [gone](gone.md).'));
  check(b, 0);
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md) and [[no-such-node]].'));
  check(s, 0);
});

// Wrong-case paths resolve on macOS and Windows but are broken on Linux and GitHub, so these cases must
// report the same error on every filesystem; none of them may depend on how the host compares names.
test('check.js: Markdown links - a wrong-case filename is an error naming the on-disk spelling', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](./Beta.md).'));
  const r = check(s, 1, ['broken Markdown link: ./Beta.md (case differs on disk: beta.md)']);
  assert((r.out.match(/broken Markdown link/g) || []).length === 1, `expected exactly one broken link\n${tail(r.out)}`);
});

test('check.js: Markdown links - a wrong-case directory segment is an error', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md) and [gamma](../Styles/gamma.md).'));
  check(s, 1, ['broken Markdown link: ../Styles/gamma.md (case differs on disk: styles)']);
});

test('check.js: Markdown links - exact case through ./ and ../ segments is clean', () => {
  const s = storeFixture();
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](./beta.md) and [gamma](../styles/./gamma.md).'));
  const r = check(s, 0);
  assert(!/case differs|broken/.test(r.out), `exact case reported\n${tail(r.out)}`);
});

test('check.js: a wrong-case typed-edge path is an error; a missing one keeps the plain broken error', () => {
  const s = storeFixture();
  const fm = (edge) => ['description: Alpha', 'type: concept', 'status: active', `updated: ${TODAY}`, 'tags: [ci]', `supersedes: ${edge}`];
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md).', fm('../styles/Gamma.md')));
  check(s, 1, ['broken typed edge: ../styles/Gamma.md (case differs on disk: gamma.md)']);
  write(s, 'techniques/alpha.md', node('Alpha', 'See [beta](beta.md) and [gone](Gone.md).', fm('../styles/gone.md')));
  const r = check(s, 1, ['broken typed edge: ../styles/gone.md', 'broken Markdown link: Gone.md']);
  assert(!/case differs/.test(r.out), `a missing target was reported as a case mismatch\n${tail(r.out)}`);
});

// --- session memory: the sentence an owner adds to BRAIN.md --------------------------------------------
test('session memory: the sentence fits the Cadence paragraph, adds no line or finding, and is not in the template', () => {
  const hooks = fs.readFileSync(path.join(ROOT, 'standalone/synaptic/references/capture-hooks.md'), 'utf8').replace(/\r\n/g, '\n');
  const found = hooks.match(/```text\n +(\*\*Session memory: [^\n]+)\n +```/);
  assert(found, 'capture-hooks.md: the session-memory sentence is missing or takes more than one line');
  const template = fs.readFileSync(path.join(TEMPLATES, 'BRAIN.md'), 'utf8').replace(/\r\n/g, '\n');
  assert(!template.includes('**Session memory'), 'the shipped template carries the optional sentence');
  const lines = template.trimEnd().split('\n');
  const cadence = lines.flatMap((l, i) => (l.includes('**Cadence:**') ? [i] : []));
  assert(cadence.length === 1, `expected one Cadence paragraph in the template, found ${cadence.length}`);
  const b = validBrain();
  write(b, 'BRAIN.md', lines.join('\n'));
  const before = check(b, 0).out;
  lines[cadence[0]] += ` ${found[1]}`;
  write(b, 'BRAIN.md', lines.join('\n'));
  const after = check(b, 0).out;
  assert(after === before, `the sentence changed check.js output\n--- before\n${tail(before)}\n--- after\n${tail(after)}`);
});

// --- done ----------------------------------------------------------------------------------------------
for (const d of scratch) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) { /* best effort */ } }
console.log(`1..${n}`);
console.log(failed === 0 ? `# all ${n} passed (node ${process.version}, ${process.platform})` : `# ${failed} of ${n} FAILED (node ${process.version}, ${process.platform})`);
process.exit(failed > 0 ? 1 : 0);
