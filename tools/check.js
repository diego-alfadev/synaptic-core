#!/usr/bin/env node
// tools/check.js — Synaptic Brain lint helper (v1.0)
// Usage: node tools/check.js [path-to-.synaptic] [--deep]   (default: ./.synaptic)
//   --deep also lints every node store the brain mounts (its owner normally does).
// Node >= 18, zero npm dependencies — only node:* modules.

'use strict';

const fs   = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

// Shared, canonical knowledge-scoped / MOC-excluded edge-graph universe.
// KEEP IN SYNC: this is the SAME module tools/graph.js imports, so check.js and
// graph.html always report the identical topology (council cross-cutting rule).
const {
  buildBrainGraph, extractMarkdownLinks, classifyMarkdownTarget, markdownLinkTargets,
  extractFrontmatterEdgesTyped, isExcludedPath, mountTarget,
} = require('./lib/brain-graph');
const { parseFrontmatter, resolveManifest } = require('./lib/brain-manifest');

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

const cliArgs   = process.argv.slice(2);
const deep      = cliArgs.includes('--deep');
const brainRoot = path.resolve(cliArgs.filter(a => a !== '--deep')[0] || './.synaptic');

if (!fs.existsSync(brainRoot)) {
  console.error(`ERROR: path not found: ${brainRoot}`);
  process.exit(1);
}

const manifest = resolveManifest(brainRoot);
const isStore  = manifest.kind === 'store';
const nodeRoot = manifest.nodeRoot;
const wikiLinks = manifest.links !== 'markdown';
const mdLinks   = manifest.links !== 'wikilink';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function readLines(filePath) {
  return readText(filePath).split('\n');
}

/** True if file lives under templates/ (any depth). */
function isUnderTemplates(filePath) {
  if (isStore) return false; // brain-layout folders mean nothing in a store: every .md there is a node
  const rel = path.relative(brainRoot, filePath);
  return rel.startsWith('templates' + path.sep) || rel.startsWith('templates/');
}

/**
 * True if file lives under references/raw/ (any depth).
 * references/raw/ holds verbatim captured payloads — any [[...]] inside is source
 * text, NOT an authored edge — so it is scaffolding excluded from link validation.
 */
function isUnderReferencesRaw(filePath) {
  if (isStore) return false;
  const rel = path.relative(brainRoot, filePath).replace(/\\/g, '/');
  return rel === 'references/raw' || rel.startsWith('references/raw/');
}

/**
 * True if file lives under audits/ (any depth) at the brain root.
 * audits/ holds CLOSED audit reports — a snapshot in time that may reference nodes
 * which were later renamed/removed. Any [[...]] inside is a historical pointer, NOT a
 * live authored edge, so audits/ is scaffolding excluded from broken-link validation
 * (same treatment as references/raw/ and templates/). audits/ is a root sibling of
 * knowledge/, so Checks 2/3/4/8/9 (which walk knowledge/ + registries/) never see it,
 * and its absence is never an error (additive, backward-compatible).
 */
function isUnderAudits(filePath) {
  if (isStore) return false;
  const rel = path.relative(brainRoot, filePath).replace(/\\/g, '/');
  return rel === 'audits' || rel.startsWith('audits/');
}

/** Closed work records are frozen history: a later rename must not turn them into errors. */
function isUnderPlaygroundArchive(filePath) {
  if (isStore) return false;
  return path.relative(brainRoot, filePath).replace(/\\/g, '/').startsWith('playgrounds/archive/');
}

/**
 * True for MOC/sentinel files excluded from content checks.
 * INDEX.md, _index.md, README.md are excluded from frontmatter/naming/orphan checks.
 */
function isMocFile(filePath) {
  const base = path.basename(filePath).toLowerCase();
  return base === 'index.md' || base === 'readme.md' || base === '_index.md';
}

/** True if value is a {{...}} placeholder. */
function isPlaceholder(value) {
  return typeof value === 'string' && /^\{\{.+\}\}$/.test(value.trim());
}

/**
 * True if the frontmatter `lint` field carries a given flag.
 * Accepts a scalar (`lint: allow-large`) or a list (`lint: [allow-large, …]` /
 * block-list form — parseFrontmatter returns lists as arrays). Absent/other-typed
 * values → false. Optional additive frontmatter → NO schema bump.
 */
function hasLintFlag(lintValue, flag) {
  if (lintValue === undefined || lintValue === null) return false;
  if (Array.isArray(lintValue)) return lintValue.some(v => String(v).trim() === flag);
  return String(lintValue).trim() === flag;
}

/**
 * Walk a directory recursively, returning absolute .md file paths.
 * Returns [] if the directory does not exist.
 */
function walkMd(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        // Scratch is non-authoritative intermediate material, never audited (contract §6).
        if (!isStore && entry.name === 'scratch' && path.relative(brainRoot, full).split(path.sep)[0] === 'playgrounds') continue;
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        results.push(full);
      }
    }
  }
  walk(dir);
  return results;
}

/** The node-root walk minus the manifest's `exclude` prefixes (knowledge/ for a brain). */
function walkNodes() {
  return walkMd(nodeRoot).filter(f => !isExcludedPath(nodeRoot, manifest.exclude, f));
}

/**
 * Walk any dir, returning all file paths (any extension).
 * Returns [] if the directory does not exist.
 */
function walkAll(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  function walk(current) {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        results.push(full);
      }
    }
  }
  walk(dir);
  return results;
}

/**
 * Shared fence/comment/inline-code stripper (line walker).
 * Walks `lines` and yields, per surviving prose line, the text that remains AFTER:
 *   - dropping fenced code blocks (``` ... ``` or ~~~ ... ~~~) entirely
 *   - dropping HTML comment blocks (<!-- ... -->) — multi-line and single-line
 *   - blanking inline code spans (`...`) to spaces (length-preserving)
 * A callback receives each surviving prose string. Lines that are fully consumed
 * (a fence delimiter, a line inside a fence/comment, or a line that only opened a
 * comment) contribute no callback for their skipped portion.
 *
 * This is the SINGLE source of "is this real prose?" — reused by both the wikilink
 * extractor (Check 5) and the non-live `{{...}}` placeholder scan (Check: non-live
 * artifacts). Keeping one walker prevents the fence-blindness bug class that was
 * fixed for wikilinks (v1.2.0 council fix) from being reintroduced for a new token.
 */
function stripNonProse(lines, onProse) {
  let inComment = false;
  let inFence = false;

  for (const rawLine of lines) {
    if (inComment) {
      if (rawLine.includes('-->')) inComment = false;
      continue;
    }
    // Fenced code block toggle: a line opening or closing ``` / ~~~ flips the flag;
    // the delimiter line and everything inside the fence are not prose.
    if (/^\s*(```|~~~)/.test(rawLine)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    // Blank inline code spans — MULTI-backtick first, then single (length-preserving so
    // column offsets stay stable). A ``double-backtick`` span (used to quote text that
    // itself contains a backtick, e.g. ``[[x]]``) must be blanked before the single pass,
    // otherwise /`[^`]*`/ matches the empty run between the two leading backticks and
    // leaves the [[x]] inside exposed as a FALSE wikilink. Kept identical to
    // tools/lib/brain-graph.js extractBodyWikilinks so the two edge universes never diverge.
    let line = rawLine
      .replace(/``[^`]*``/g, m => ' '.repeat(m.length))
      .replace(/`[^`]*`/g, m => ' '.repeat(m.length));

    if (line.includes('<!--')) {
      if (!line.includes('-->')) {
        // Comment opens and does not close on this line: only the text BEFORE
        // the opener is prose; the rest is swallowed by the comment.
        onProse(line.slice(0, line.indexOf('<!--')));
        inComment = true;
        continue;
      }
      // One or more single-line comments — strip them out.
      line = line.replace(/<!--.*?-->/g, '');
    }

    onProse(line);
  }
}

/**
 * Extract all [[wikilinks]] from lines, skipping:
 *   - HTML comment blocks (<!-- ... -->)
 *   - fenced code blocks (``` ... ``` or ~~~ ... ~~~)
 *   - inline code spans (`...`)
 * Returns an array of raw link strings (may contain # or | — strip those for resolution).
 */
function extractWikilinks(lines) {
  const links = [];
  stripNonProse(lines, (prose) => {
    for (const m of prose.matchAll(/\[\[([^\]]+)\]\]/g)) links.push(m[1].trim());
  });
  return links;
}

/**
 * True if any surviving PROSE line (fences / comments / inline-code stripped)
 * contains a {{...}} placeholder token. Fence-aware by construction — a node that
 * quotes `{{placeholder}}` inside a code fence or an inline `code span` is NOT flagged.
 */
function hasProsePlaceholder(lines) {
  let found = false;
  stripNonProse(lines, (prose) => {
    if (!found && /\{\{[^}]*\}\}/.test(prose)) found = true;
  });
  return found;
}

/**
 * Normalise a wikilink target: strip #anchor and |alias, trim.
 */
function normLink(raw) {
  return raw.split('#')[0].split('|')[0].trim();
}

/**
 * Build a lookup set of all resolvable wikilink targets from the brain.
 * Keys: basenames without extension, and relative paths from brainRoot without extension.
 */
function buildLinkIndex(root) {
  const index = new Set();
  const dirs = isStore ? [root] : [
    path.join(root, 'knowledge'),
    path.join(root, 'registries'),
    path.join(root, 'references'),
    path.join(root, 'harness'),
    // audits/ = closed audit reports (root sibling). Included so a LIVE node may link
    // TO a closed audit — [[audits/2026-…]] — without a broken-link ERROR. (Links FROM
    // inside audits/ are separately excluded via isUnderAudits in Check 5.)
    path.join(root, 'audits'),
  ];
  // Also add any .md directly at brain root
  for (const entry of (fs.existsSync(root) ? fs.readdirSync(root, { withFileTypes: true }) : [])) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      index.add(path.basename(entry.name, '.md'));
      index.add(entry.name); // with extension
    }
  }
  for (const dir of dirs) {
    for (const f of walkMd(dir)) {
      const stem = path.basename(f, '.md');
      index.add(stem);
      // Relative from brain root without extension: e.g. "knowledge/example-cluster/_index"
      const rel = path.relative(root, f).replace(/\\/g, '/').replace(/\.md$/, '');
      index.add(rel);
      // Also the filename with extension
      const relWithExt = path.relative(root, f).replace(/\\/g, '/');
      index.add(relWithExt);
    }
  }
  return index;
}

/** Parse a date string; return Date or null. */
function parseDate(str) {
  if (!str || isPlaceholder(str)) return null;
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
}

const NINETY_DAYS_MS = 90 * 24 * 60 * 60 * 1000;
const KNOWLEDGE_BUDGET = 150;
const BRAIN_BUDGET = 110;

// Closed, lowercase token sets for the two OPTIONAL orthogonal frontmatter axes
// (v1.4.0 §5.5). Both are advisory-only surfaces — an out-of-set value is a WARN
// (typo/near-collision), never an ERROR, and NEVER gates the exit code (C1 exit-0
// discipline). Kept as module-level constants so the frontmatter check and the
// token advisory share ONE source of the allowed tokens (no second hand-kept list).
//   status    — content trust/freshness: is this still true/current?
//   lifecycle — role/actionability: what part does this play in my work now?
// Absent-defaults differ (documented in docs/): absent `status` = UNTRIAGED (never
// silently promoted to `active`); absent `lifecycle` = the benign role default `area`.
const STATUS_ENUM    = ['active', 'stale', 'archived'];
const LIFECYCLE_ENUM = ['project', 'area', 'resource', 'dormant'];

// ---------------------------------------------------------------------------
// Findings collector
// ---------------------------------------------------------------------------

const errors   = [];
const warnings = [];

function err(file, message) {
  errors.push({ file: path.relative(brainRoot, file), message });
}

function warn(file, message) {
  warnings.push({ file: path.relative(brainRoot, file), message });
}

// ---------------------------------------------------------------------------
// Check 1: Required layout + v0.x leftovers
// ---------------------------------------------------------------------------

function checkLayout() {
  for (const p of manifest.problems) err(p.file, p.message);
  if (isStore) {
    if (storeNodeCount() === 0) err(manifest.file, 'store has no nodes (a store must hold at least one node outside its MOC files and exclude prefixes)');
    return;
  }

  const brainFile = path.join(brainRoot, 'BRAIN.md');
  if (!fs.existsSync(brainFile)) {
    err(brainFile, 'BRAIN.md is missing');
  }

  const indexFile = path.join(brainRoot, 'knowledge', 'INDEX.md');
  if (!fs.existsSync(indexFile)) {
    err(indexFile, 'knowledge/INDEX.md is missing');
  }

  // v0.x leftover files at brain root
  const leftoverRootFiles = [
    'BOOTSTRAP.md', 'MANIFEST.md', 'HEARTBEAT.md', 'cortex.config.yaml',
  ];
  for (const f of leftoverRootFiles) {
    if (fs.existsSync(path.join(brainRoot, f))) {
      err(path.join(brainRoot, f), `v0.x leftover file: ${f}`);
    }
  }

  // identity/HEARTBEAT.md (v0.3 path)
  const heartbeatInIdentity = path.join(brainRoot, 'identity', 'HEARTBEAT.md');
  if (fs.existsSync(heartbeatInIdentity)) {
    err(heartbeatInIdentity, 'v0.x leftover file: identity/HEARTBEAT.md');
  }

  // _tree.yaml under knowledge/
  const treeYaml = path.join(brainRoot, 'knowledge', '_tree.yaml');
  if (fs.existsSync(treeYaml)) {
    err(treeYaml, 'v0.x leftover file: knowledge/_tree.yaml');
  }

  // inventory/ directory (v0.x name for registries/)
  const inventoryDir = path.join(brainRoot, 'inventory');
  if (fs.existsSync(inventoryDir) && fs.statSync(inventoryDir).isDirectory()) {
    err(inventoryDir, 'v0.x leftover directory: inventory/ (should be registries/)');
  }

  // top-level playbooks/ directory (v0.x silos — now playbooks are typed nodes in knowledge/)
  const playbooksDir = path.join(brainRoot, 'playbooks');
  if (fs.existsSync(playbooksDir) && fs.statSync(playbooksDir).isDirectory()) {
    err(playbooksDir, 'v0.x leftover directory: top-level playbooks/ (playbooks are now typed nodes in knowledge/)');
  }
}

function storeNodeCount() {
  return walkNodes().filter(f => !isUnderTemplates(f) && !isMocFile(f)).length;
}

// ---------------------------------------------------------------------------
// Check 2: Frontmatter required fields on knowledge nodes + registries
// ---------------------------------------------------------------------------

const REQUIRED_FIELDS = ['description', 'type', 'status', 'updated', 'tags'];

function checkFrontmatter() {
  // Candidates: knowledge/**/*.md + registries/**/*.md
  // Exclude: INDEX.md, _index.md, README.md, templates/
  const candidates = [
    ...walkNodes(),
    ...(isStore ? [] : walkMd(path.join(brainRoot, 'registries'))),
  ];

  for (const filePath of candidates) {
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const lines = readLines(filePath);
    const fm = parseFrontmatter(lines);

    if (!fm) {
      err(filePath, 'missing frontmatter (no --- block found)');
      continue;
    }

    for (const field of REQUIRED_FIELDS) {
      const val = fm[field];
      if (val === undefined || val === null) {
        // Absent `status` is UNTRIAGED — neither trusted-current nor stale — and is
        // NEVER silently promoted to `active` (v1.4.0 §5.5(b)). On knowledge/registries
        // nodes `status` is REQUIRED, so an absent value ERRORs here rather than being
        // read as a benign default; the token advisory below covers the fail-open
        // sibling case (present-but-mistyped, which passes this presence check).
        err(filePath, `frontmatter missing required field: ${field}`);
      }
    }

    // status: typo-advisory (v1.4.0 §5.5(c) fix (c)). `status` passes the presence
    // check above as long as SOME value is present — so a hand-edit typo (`Active`,
    // `Archived`, `stalr`, a trailing-space `active `) sails through and would then be
    // treated by downstream tooling as an UNKNOWN token (effectively unset → fail-open,
    // silently NOT `active`). Surface it as a WARN (never ERROR/gate) so the typo is
    // visible instead of failing open. Mirrors the lifecycle WARN below; parseFrontmatter
    // already .trim()s scalar values, so a trailing-space value is normalised before the
    // set test (an author who wrote `Active ` sees "Active", the real defect).
    // author-complete; verify with Node on a real run.
    const status = fm.status;
    if (status !== undefined && status !== null) {
      if (Array.isArray(status)) {
        // status must be a scalar; a list form (block/inline) is a shape error, not an enum typo —
        // emit a distinct WARN so the message is legible instead of stringifying the array against the enum.
        warn(filePath, `frontmatter "status" should be a scalar, got a list: [${status.join(', ')}]`);
      } else if (!STATUS_ENUM.includes(String(status).trim())) {
        warn(filePath, `frontmatter "status" is "${status}" — expected one of ${STATUS_ENUM.join(' | ')} (a mistyped value fails open: it is treated as unknown/untriaged, NOT silently as "active")`);
      }
    }

    // tags: must be a YAML list
    const tags = fm.tags;
    if (tags !== undefined && tags !== null) {
      if (!Array.isArray(tags)) {
        // scalar value — not a list
        warn(filePath, `frontmatter "tags" should be a YAML list, got scalar: "${tags}"`);
      } else if (tags.length === 0) {
        warn(filePath, 'frontmatter "tags" is an empty list — add at least one tag');
      }
    }

    // lifecycle: OPTIONAL additive axis — never required, never ERRORs. If present, it must be
    // one of the closed enum values (module-level LIFECYCLE_ENUM, shared with the status advisory
    // above); an out-of-enum value is a WARN (typo/near-collision), never a gate. Absent → legal
    // (treated as `area`; no schema bump). (v1.4.0 §5.5(c) — the lifecycle half of the typo-advisory.)
    // author-complete; verify with Node on a real run.
    const lifecycle = fm.lifecycle;
    if (lifecycle !== undefined && lifecycle !== null) {
      if (Array.isArray(lifecycle)) {
        // lifecycle must be a scalar; a list form is a shape error, not an enum typo — emit a distinct WARN.
        warn(filePath, `frontmatter "lifecycle" should be a scalar, got a list: [${lifecycle.join(', ')}]`);
      } else if (!LIFECYCLE_ENUM.includes(String(lifecycle).trim())) {
        warn(filePath, `frontmatter "lifecycle" is "${lifecycle}" — expected one of ${LIFECYCLE_ENUM.join(' | ')} (optional field; leave absent for the default "area")`);
      }
    }

    // evidence: optional; validated only against the ladder the manifest declares (weakest first).
    const evidence = fm.evidence;
    if (evidence !== undefined && evidence !== null) {
      const levels = manifest.evidenceLevels;
      if (!levels) {
        warn(filePath, `frontmatter "evidence" is "${evidence}" but the manifest declares no evidence_levels (undeclared)`);
      } else if (!levels.includes(String(evidence).trim())) {
        warn(filePath, `frontmatter "evidence" is "${evidence}" — expected one of ${levels.join(' | ')} (evidence_levels; write a compound claim as its weakest level)`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Check 3: Naming — knowledge node files must be kebab-case; no duplicate basenames
// ---------------------------------------------------------------------------

const KEBAB_RE = /^[a-z0-9]+(-[a-z0-9]+)*\.md$/;

function checkNaming() {
  if (!fs.existsSync(nodeRoot)) return;

  const seen  = new Map(); // stem -> first file path
  const dupes = new Set(); // stems already reported

  for (const filePath of walkNodes()) {
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const base = path.basename(filePath);

    if (!KEBAB_RE.test(base)) {
      err(filePath, `filename is not kebab-case: "${base}"`);
    }

    const stem = path.basename(filePath, '.md');
    if (seen.has(stem)) {
      if (!dupes.has(stem)) {
        err(seen.get(stem), `duplicate basename: "${stem}.md" appears in multiple locations`);
        dupes.add(stem);
      }
      err(filePath, `duplicate basename: "${stem}.md" appears in multiple locations`);
    } else {
      seen.set(stem, filePath);
    }
  }
}

// ---------------------------------------------------------------------------
// Check 4: MOC coverage (orphan nodes)
// ---------------------------------------------------------------------------

function checkMocCoverage() {
  const knowledgeDir   = nodeRoot;
  const knowledgeIndex = path.join(nodeRoot, 'INDEX.md');
  const hubLabel       = isStore ? 'INDEX.md' : 'knowledge/INDEX.md';
  const targetsByMoc   = new Map();
  const mdLinked = (mocFile, filePath) => {
    if (!mdLinks || !fs.existsSync(mocFile)) return false;
    if (!targetsByMoc.has(mocFile)) targetsByMoc.set(mocFile, markdownLinkTargets(mocFile));
    return targetsByMoc.get(mocFile).has(path.resolve(filePath));
  };

  if (!fs.existsSync(knowledgeDir)) return;

  const indexText = fs.existsSync(knowledgeIndex) ? readText(knowledgeIndex) : '';

  // Discover clusters: immediate subdirectories of knowledge/
  const clusters = [];
  if (fs.existsSync(knowledgeDir)) {
    for (const entry of fs.readdirSync(knowledgeDir, { withFileTypes: true })) {
      if (entry.isDirectory() && !isExcludedPath(nodeRoot, manifest.exclude, path.join(knowledgeDir, entry.name))) clusters.push(entry.name);
    }
  }

  // Each cluster _index.md must be reachable from knowledge/INDEX.md
  for (const cluster of clusters) {
    const clusterIndex = path.join(knowledgeDir, cluster, '_index.md');
    if (!fs.existsSync(clusterIndex)) continue; // no _index to check
    // INDEX.md must link to this cluster somehow: [[cluster/_index]] or [[cluster/_index.md]]
    const stem = cluster + '/_index';
    const stemNoSlash = cluster + '_index';
    const linked =
      indexText.includes(`[[${stem}]]`) ||
      indexText.includes(`[[${stem}.md]]`) ||
      indexText.includes(`[[${stemNoSlash}]]`) ||
      indexText.includes(cluster + '/'); // path reference
    if (!linked) {
      err(clusterIndex, `cluster _index.md not linked from ${hubLabel}: [[${stem}]]`);
    }
  }

  // Every knowledge node must be referenced from its cluster _index.md OR from INDEX.md
  for (const filePath of walkNodes()) {
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const stem = path.basename(filePath, '.md');
    const parentDir = path.dirname(filePath);
    const clusterIndexPath = path.join(parentDir, '_index.md');

    // Check cluster _index.md first
    let found = false;
    if (wikiLinks && fs.existsSync(clusterIndexPath)) {
      const clusterText = readText(clusterIndexPath);
      found = clusterText.includes(`[[${stem}]]`) ||
              clusterText.includes(`[[${stem}.md]]`);
    }
    if (!found) found = mdLinked(clusterIndexPath, filePath);

    // Fallback: check root INDEX.md
    if (!found && wikiLinks) {
      found = indexText.includes(`[[${stem}]]`) ||
              indexText.includes(`[[${stem}.md]]`);
    }
    if (!found) found = mdLinked(knowledgeIndex, filePath);

    if (!found) {
      err(filePath, `node "${stem}" not referenced from its cluster _index.md or ${hubLabel}`);
    }
  }
}

/** Each mount is spelled as on disk and linked from the hub: BRAIN → hub → store INDEX → node. */
function checkMounts() {
  const hub = path.join(nodeRoot, 'INDEX.md');
  const hubLinks = fs.existsSync(hub) && wikiLinks ? extractWikilinks(readLines(hub)).map(normLink) : [];
  const hubPaths = fs.existsSync(hub) && mdLinks ? markdownLinkTargets(hub) : new Set();
  for (const m of manifest.mounts) {
    const spelled = resolveExactCase(brainRoot, m.declared);
    if (!spelled.ok) err(manifest.file, `mount "${m.declared}": case differs on disk: ${spelled.onDisk}`);
    if (!hubLinks.includes(`${m.id}/INDEX`) && !hubLinks.includes(`${m.id}/INDEX.md`) && !hubPaths.has(m.file)) {
      err(hub, `mount \`${m.id}\` is not linked from knowledge/INDEX.md: link its INDEX.md`);
    }
  }
}

// ---------------------------------------------------------------------------
// Check 5: Broken [[wikilinks]]
// ---------------------------------------------------------------------------

function checkBrokenLinks() {
  // Build index of all known link targets
  const linkIndex = buildLinkIndex(brainRoot);

  // Check all .md files in the brain, excluding scaffolding that legitimately
  // carries placeholder/example wikilinks or verbatim payloads (NOT real edges):
  //   - templates/      (example/placeholder content: [[target]], [[related-node]], [[x]])
  //   - references/raw/  (verbatim captured payloads; any [[...]] inside is source text)
  //   - audits/         (closed audit reports; [[...]] inside is a historical pointer
  //                      to nodes that may have been renamed/removed since the audit)
  //   - playgrounds/archive/ (closed work records, never edited after close; same reason)
  //   - MOC files (_index.md, INDEX.md, README.md): they list nodes that
  //     should exist; the orphan check (check 4) covers the inverse.
  //     In a fresh/seed brain MOC files will always have placeholder links.
  //   - manifest `exclude` prefixes (payloads under the node root).
  // Markdown links are existence-checked in MOC files too: in markdown mode the hub is the
  // only thing that makes a node reachable, so a dead hub link must not pass silently.
  for (const filePath of walkMd(brainRoot)) {
    if (isUnderTemplates(filePath) || isUnderReferencesRaw(filePath) ||
        isUnderAudits(filePath) || isUnderPlaygroundArchive(filePath) ||
        isExcludedPath(nodeRoot, manifest.exclude, filePath)) continue;
    const isMoc = isMocFile(filePath);
    if (isMoc && !mdLinks) continue;

    const lines = readLines(filePath);
    if (mdLinks) checkMarkdownLinks(filePath, lines);
    if (isMoc || !wikiLinks) continue;

    const rawLinks = extractWikilinks(lines);

    for (const rawLink of rawLinks) {
      const target = normLink(rawLink);
      if (!target) continue;
      // Skip placeholder links like [[{{example-cluster}}/_index]]
      if (target.includes('{{')) continue;
      const mounted = mountTarget(manifest.mounts, target);
      if (mounted ? !(mounted.rel && resolveExactCase(mounted.mount.root, mounted.rel).ok) : !linkIndex.has(target)) {
        err(filePath, `broken wikilink: [[${rawLink}]]`);
      }
    }
  }
}

/**
 * Walk a relative target from `fromDir` against real directory listings, so a wrong-case segment fails
 * on case-insensitive filesystems (macOS, Windows) exactly as it does on Linux and GitHub.
 * Returns { ok: true } | { ok: false } | { ok: false, onDisk }.
 */
function resolveExactCase(fromDir, target) {
  let dir = fromDir;
  for (const seg of path.posix.normalize(target).split('/')) {
    if (seg === '' || seg === '.') continue;
    if (seg === '..') { dir = path.dirname(dir); continue; }
    let entries;
    try {
      entries = fs.readdirSync(dir);
    } catch (_) {
      // Unlistable (ENOTDIR, EACCES): fall back to plain existence rather than invent a finding.
      return { ok: fs.existsSync(path.resolve(fromDir, target)) };
    }
    if (!entries.includes(seg)) {
      const onDisk = entries.find((e) => e.toLowerCase() === seg.toLowerCase());
      return onDisk ? { ok: false, onDisk } : { ok: false };
    }
    dir = path.join(dir, seg);
  }
  return { ok: true };
}

/** Relative Markdown links and typed-edge paths must exist with exact case; any file or folder is fine. */
function checkMarkdownLinks(filePath, lines) {
  const checkTarget = (raw, label) => {
    const c = classifyMarkdownTarget(raw);
    if (!c) return;
    if (c.kind === 'absolute') {
      warn(filePath, `root-absolute Markdown link not checked: ${raw} (write it relative to this file)`);
      return;
    }
    const r = resolveExactCase(path.dirname(filePath), c.target);
    if (r.onDisk) err(filePath, `${label}: ${raw} (case differs on disk: ${r.onDisk})`);
    else if (!r.ok) err(filePath, `${label}: ${raw}`);
  };
  stripNonProse(lines, (prose) => {
    for (const link of extractMarkdownLinks(prose)) checkTarget(link.raw, 'broken Markdown link');
  });
  for (const edge of extractFrontmatterEdgesTyped(lines, manifest.links)) {
    if (edge.path) checkTarget(edge.target, 'broken typed edge');
  }
}

// ---------------------------------------------------------------------------
// Check 5b: Non-live artifacts leaking into knowledge/
// ---------------------------------------------------------------------------
// knowledge/ is LIVE nodes only. Templates, closed-audit reports, MIGRATION_DONE
// checklists, and migration-staging leftovers must live elsewhere
// (templates/ | audits/ | playgrounds/ | _migration-staging/), never in knowledge/.
//
// Council split (BINDING — v1.2.1-v1.3.0-council-verdict.md C4):
//   ERROR — only zero-false-positive, name-based artifacts:
//     * a file named MIGRATION_DONE.md under knowledge/
//     * a `_migration-staging/` path segment appearing INSIDE knowledge/
//   WARN  — fuzzy heuristics (never gate on these):
//     * a node whose surviving PROSE (fence-aware) carries a {{...}} placeholder
//       → looks like an unfilled template
//     * a file whose NAME matches a closed-audit-report pattern
//       → looks like it belongs in audits/
//
// Topology note: playgrounds/ and _migration-staging/ are BRAIN-ROOT SIBLINGS of
// knowledge/, never children of it. We therefore do NOT scan knowledge/**/playgrounds/;
// we flag `_migration-staging/` only when it has leaked INSIDE knowledge/.
//
// Audit-report name heuristic: a date-prefixed file (YYYY-MM-DD…), OR a name where
// "audit" appears as the TYPE token — at the very start (audit-2026-07-report.md) or as
// the final token before .md (2026-07-02-audit.md, cluster-audit.md). Deliberately NOT a
// bare substring: a descriptive knowledge node that merely mentions auditing
// (e.g. synaptic-audit-outcome.md — "audit" sandwiched mid-name) must NOT trip this WARN.
const AUDIT_NAME_RE = /^\d{4}-\d{2}-\d{2}|^audit[-_]|[-_]audit\.md$/i;

function checkNonLiveArtifacts() {
  if (!fs.existsSync(nodeRoot)) return;

  for (const filePath of walkNodes()) {
    // templates/ under knowledge/ is legitimate scaffolding; MOC files are sentinels.
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const base = path.basename(filePath);
    const rel  = path.relative(brainRoot, filePath).replace(/\\/g, '/');

    // --- ERROR: exact-name / path-segment artifacts (zero false positives) ---
    const isMigrationDone = base === 'MIGRATION_DONE.md';
    // `_migration-staging/` leaked INSIDE knowledge/ (a path segment, not the filename).
    const inLeakedStaging = /\/_migration-staging\//.test('/' + rel + '/');

    if (isMigrationDone) {
      err(filePath, 'non-live artifact in knowledge/: MIGRATION_DONE.md — move to the brain root or _migration-staging/ (git-ignored/removed at soak-end)');
    }
    if (inLeakedStaging) {
      err(filePath, 'non-live artifact in knowledge/: _migration-staging/ leftover — staging is a root sibling of knowledge/, not a child of it');
    }

    // Exact-name artifacts already ERRORed above — do not ALSO emit the fuzzy WARNs
    // for them (MIGRATION_DONE.md legitimately carries {{...}} template placeholders).
    if (isMigrationDone || inLeakedStaging) continue;

    // --- WARN: fuzzy heuristics (never gate) ---
    // (a) placeholder-bearing node — fence-aware prose scan (shared stripNonProse).
    if (hasProsePlaceholder(readLines(filePath))) {
      warn(filePath, 'possible non-live artifact in knowledge/: contains a {{...}} placeholder in prose — an unfilled template belongs in templates/, not knowledge/');
    }
    // (b) audit-report-looking filename.
    if (AUDIT_NAME_RE.test(base)) {
      warn(filePath, `possible non-live artifact in knowledge/: filename "${base}" looks like a closed-audit report — closed audits belong in audits/, not knowledge/`);
    }
  }
}

// ---------------------------------------------------------------------------
// Check 6: Registries — type: registry frontmatter + listed in registries/_index.md
// ---------------------------------------------------------------------------

function checkRegistries() {
  if (isStore) return;
  const registriesDir   = path.join(brainRoot, 'registries');
  const registriesIndex = path.join(brainRoot, 'registries', '_index.md');

  if (!fs.existsSync(registriesDir)) return;

  const indexText = fs.existsSync(registriesIndex) ? readText(registriesIndex) : '';

  for (const filePath of walkMd(registriesDir)) {
    const base = path.basename(filePath);
    // Skip the index and template files
    if (base === '_index.md' || base === '_registry_template.md') continue;

    // Must have type: registry
    const fm = parseFrontmatter(readLines(filePath));
    if (!fm || fm.type !== 'registry') {
      err(filePath, 'registry file missing "type: registry" frontmatter');
    }

    // Must be listed in registries/_index.md
    const stem = path.basename(filePath, '.md');
    const listed =
      indexText.includes(`[[${stem}]]`) ||
      indexText.includes(`[[${stem}.md]]`) ||
      indexText.includes(base); // plain filename mention
    if (!listed) {
      err(filePath, `registry "${stem}" not listed in registries/_index.md`);
    }
  }
}

// ---------------------------------------------------------------------------
// Check 7: References — each references/* listed in references/_index.md (WARN only)
// ---------------------------------------------------------------------------

const OS_JUNK = new Set(['.ds_store', 'thumbs.db', 'desktop.ini']);

function checkReferences() {
  if (isStore) return;
  const refsDir   = path.join(brainRoot, 'references');
  const refsIndex = path.join(brainRoot, 'references', '_index.md');

  if (!fs.existsSync(refsDir)) return;

  const indexText = fs.existsSync(refsIndex) ? readText(refsIndex) : '';
  const folderIndex = new Map(); // first-level folder -> its README/_index text, or null if _index.md never names it

  // A first-level folder that references/_index.md names (as a whole path segment or a link target,
  // never as a substring of another name) may index its own files in its README.md or _index.md.
  function folderIndexText(dir) {
    if (folderIndex.has(dir)) return folderIndex.get(dir);
    const d = dir.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const named = new RegExp(
      `(?:^|[^A-Za-z0-9._-])${d}/` +                       // samples/ , references/samples/x.md
      `|\\]\\(\\s*(?:[^)\\s]*/)?${d}\\s*\\)` +              // [S](samples) , [S](./samples)
      `|\\[\\[(?:[^\\]|]*/)?${d}(?:\\]\\]|\\||#)`,          // [[samples]] , [[references/samples|S]]
      'm').test(indexText);
    let text = null;
    if (named) {
      text = ['README.md', '_index.md']
        .map((f) => path.join(refsDir, dir, f))
        .filter((f) => fs.existsSync(f))
        .map(readText)
        .join('\n');
    }
    folderIndex.set(dir, text);
    return text;
  }

  for (const filePath of walkAll(refsDir)) {
    const base = path.basename(filePath);
    const rel  = path.relative(refsDir, filePath).replace(/\\/g, '/');
    // Skip the index itself, and anything under raw/ (binary payloads)
    if (base === '_index.md') continue;
    if (rel.startsWith('raw/') || rel.startsWith('raw\\')) continue;
    // .gitkeep placeholders
    if (base === '.gitkeep') continue;
    // Files the host OS drops into any folder: never brain content, so never indexed.
    if (OS_JUNK.has(base.toLowerCase())) continue;

    if (indexText.includes(base) || indexText.includes(rel)) continue;

    const slash = rel.indexOf('/');
    if (slash > 0) {
      const dir = rel.slice(0, slash);
      const inDir = rel.slice(slash + 1);
      const text = folderIndexText(dir);
      if (text !== null && (inDir === 'README.md' || text.includes(base) || text.includes(inDir))) continue;
    }

    warn(filePath, `file in references/ not mentioned in references/_index.md: ${rel}`);
  }
}

// ---------------------------------------------------------------------------
// Check 8: Soft budget — knowledge nodes >150 lines (not type: reference) → WARN
// ---------------------------------------------------------------------------

function checkBudgets() {
  const brainFile = path.join(brainRoot, 'BRAIN.md');

  // BRAIN.md budget
  if (fs.existsSync(brainFile)) {
    const lines = readLines(brainFile);
    if (lines.length > BRAIN_BUDGET) {
      warn(brainFile, `BRAIN.md is ${lines.length} lines (soft budget: ${BRAIN_BUDGET})`);
    }
  }

  // knowledge nodes
  for (const filePath of walkNodes()) {
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const lines = readLines(filePath);
    if (lines.length <= KNOWLEDGE_BUDGET) continue;

    const fm = parseFrontmatter(lines);
    // Suppress the soft-budget WARN when EITHER holds (both additive, back-compat):
    //   - type: reference    (existing — deliberately long canonical doc)
    //   - lint: allow-large  (new — decouples the budget waiver from the semantic
    //     type so `type:` isn't abused as `reference` just to dodge the budget;
    //     honored as a scalar `lint: allow-large` OR a list `lint: [allow-large, …]`)
    if (fm && fm.type === 'reference') continue;
    if (fm && hasLintFlag(fm.lint, 'allow-large')) continue;

    warn(filePath, `node is ${lines.length} lines (soft budget: ${KNOWLEDGE_BUDGET}; tag "type: reference" or "lint: allow-large" to suppress)`);
  }
}

// ---------------------------------------------------------------------------
// Check 9: Staleness — updated: > 90d (skip placeholders and status: archived)
// ---------------------------------------------------------------------------

function checkStaleness() {
  const now = Date.now();
  const candidates = [
    ...walkNodes(),
    ...(isStore ? [] : walkMd(path.join(brainRoot, 'registries'))),
  ];

  for (const filePath of candidates) {
    if (isUnderTemplates(filePath) || isMocFile(filePath)) continue;

    const fm = parseFrontmatter(readLines(filePath));
    if (!fm) continue;
    if (String(fm.status || '').trim() === 'archived') continue; // archived = history, never stale

    const updated = parseDate(fm.updated);
    if (!updated) continue; // placeholder or unparseable

    if (now - updated.getTime() > NINETY_DAYS_MS) {
      const daysAgo = Math.floor((now - updated.getTime()) / (24 * 60 * 60 * 1000));
      warn(filePath, `stale: updated ${fm.updated} (${daysAgo} days ago)`);
    }
  }
}

// ---------------------------------------------------------------------------
// Check 10: Work items — tasks/INDEX.md and proposals/INDEX.md (contract §6)
// ---------------------------------------------------------------------------
// Columns are found by header name, never by position. Only table rows count: prose appended
// after the table, CRLF line ends and an absent index are all tolerated (a brain without work
// items has no indexes at all).
//
// Severity:
//   ERROR — an OPEN row whose brain-side home does not resolve; [x] with no proof; a duplicate
//           id; a status outside [ ] / [x] / [-]; and the provenance rules of the promotion
//           procedure (ids, dates, [-] reason, from/to symmetry).
//   WARN  — a CLOSED row whose brain-side home does not resolve: every brain that burned a
//           playground under the old default has such rows, and nothing migrates them. Also a
//           closed row still homed in a live playground (closing moves it under archive/).
//   UNVERIFIED — a home outside the brain (another harness's file, resolved from the workspace
//           root). check.js does not know the workspace root, so it never judges these.
//
// "Proof" is checked only where it is deterministic: [x] needs a non-empty note, and a promoted
// proposal's note must cite its T<n>. Free-text proof ("README.md, link fixed") is accepted as is.

const WORK_STATUS = ['[ ]', '[x]', '[-]'];
const BRAIN_HOME_RE = /^(playgrounds|proposals|tasks)\//;
const unverified = [];

function parseWorkIndex(filePath) {
  const rows = [];
  let cols = null;
  for (const raw of readText(filePath).split('\n')) {
    const line = raw.replace(/\r$/, '').trim();
    if (!line.startsWith('|')) continue;
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
    if (cells[0] === 'id') { cols = cells; continue; }
    if (!cols || /^-+$/.test(cells[0].replace(/:/g, ''))) continue;
    const row = {};
    cols.forEach((name, i) => { row[name] = cells[i] === undefined ? '' : cells[i]; });
    rows.push(row);
  }
  return rows;
}

const isEmptyCell = (v) => !v || v === '—' || v === '-';
const citesId = (text, id) => new RegExp(`(^|[^A-Za-z0-9_])${id}([^A-Za-z0-9_]|$)`).test(text || '');

function checkWorkItems() {
  if (isStore) return;
  const indexes = [
    { kind: 'task', prefix: 'T', file: path.join(brainRoot, 'tasks', 'INDEX.md') },
    { kind: 'proposal', prefix: 'P', file: path.join(brainRoot, 'proposals', 'INDEX.md') },
  ];
  const byKind = {};
  for (const ix of indexes) {
    byKind[ix.kind] = fs.existsSync(ix.file) ? parseWorkIndex(ix.file) : null;
    if (!byKind[ix.kind]) continue;
    const seen = new Set();
    for (const row of byKind[ix.kind]) {
      const id = row.id;
      const where = `${ix.kind} ${id || '(no id)'}`;
      if (seen.has(id)) err(ix.file, `duplicate id: ${id}`);
      seen.add(id);
      if (!new RegExp(`^${ix.prefix}[0-9]+$`).test(id)) err(ix.file, `${where}: id "${id}" is not ${ix.prefix}<n>`);
      if (!WORK_STATUS.includes(row.status)) {
        err(ix.file, `${where}: invalid status "${row.status}" — expected one of ${WORK_STATUS.join(' | ')}`);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.updated || '')) err(ix.file, `${where}: updated "${row.updated}" is not YYYY-MM-DD`);
      if (row.status === '[x]' && isEmptyCell(row.note)) err(ix.file, `${where}: done without proof — [x] needs a path, a result or a link in note`);
      if (row.status === '[-]' && isEmptyCell(row.note)) err(ix.file, `${where}: dropped without a reason in note`);

      if (ix.kind !== 'task' || isEmptyCell(row.home) || row.home === 'inline') continue;
      const home = row.home.replace(/\\/g, '/');
      if (!BRAIN_HOME_RE.test(home)) {
        unverified.push({ file: path.relative(brainRoot, ix.file), message: `${where}: external home ${home} (read in place by its owner; not checked here)` });
        continue;
      }
      const homeRel = path.relative(brainRoot, path.resolve(brainRoot, home));
      if (homeRel.startsWith('..') || path.isAbsolute(homeRel)) {
        err(ix.file, `${where}: home leaves the brain: ${home} (a brain-side home stays under the brain root)`);
        continue;
      }
      if (fs.existsSync(path.join(brainRoot, home))) {
        if (row.status !== '[ ]' && home.startsWith('playgrounds/') && !home.startsWith('playgrounds/archive/')) {
          warn(ix.file, `${where}: closed task still homed in a live playground: ${home} (closing moves it to playgrounds/archive/<year>/<id>/)`);
        }
        continue;
      }
      if (row.status === '[ ]') err(ix.file, `${where}: open task home does not resolve: ${home}`);
      else warn(ix.file, `${where}: closed task home does not resolve: ${home} (a burned or moved playground; the row is the remaining record)`);
    }
  }

  // Promotion provenance (contract §6, "Promotion"): P<n>.to and T<n>.from name each other.
  const tasks = byKind.task || [];
  const proposals = byKind.proposal || [];
  const taskById = new Map(tasks.map(t => [t.id, t]));
  const propById = new Map(proposals.map(p => [p.id, p]));
  const propFile = path.join(brainRoot, 'proposals', 'INDEX.md');
  const taskFile = path.join(brainRoot, 'tasks', 'INDEX.md');
  for (const p of proposals) {
    if (!/^T[0-9]+$/.test(p.to || '')) continue;
    if (p.status !== '[x]') err(propFile, `proposal ${p.id}: promoted to ${p.to} but not [x]`);
    if (!citesId(p.note, p.to)) err(propFile, `proposal ${p.id}: promoted, but note does not cite ${p.to}`);
    const t = taskById.get(p.to);
    if (!t || t.from !== p.id) err(propFile, `proposal ${p.id}: ${p.id} names ${p.to}, but ${p.to} is not from ${p.id}`);
  }
  for (const t of tasks) {
    if (!/^P[0-9]+$/.test(t.from || '')) continue;
    const p = propById.get(t.from);
    if (!p || p.to !== t.id) err(taskFile, `task ${t.id}: ${t.id} is from ${t.from}, but ${t.from} does not name ${t.id}`);
    const home = (t.home || '').replace(/\\/g, '/');
    if (home.startsWith('proposals/') && !home.startsWith(`proposals/${t.from}-`)) {
      err(taskFile, `task ${t.id}: home is another proposal's folder (${home}); a promoted task lives inline, in a playground or in proposals/${t.from}-<slug>/`);
    }
  }
}

// ---------------------------------------------------------------------------
// Run all checks
// ---------------------------------------------------------------------------

checkLayout();
checkFrontmatter();
checkNaming();
checkMocCoverage();
checkMounts();
checkBrokenLinks();
checkNonLiveArtifacts();
checkRegistries();
checkReferences();
checkBudgets();
checkStaleness();
checkWorkItems();

// ---------------------------------------------------------------------------
// Report — grouped by file, then summary
// ---------------------------------------------------------------------------

function printFindings(label, list) {
  if (list.length === 0) return;
  console.log(`\n${label}:`);
  const byFile = {};
  for (const item of list) {
    (byFile[item.file] = byFile[item.file] || []).push(item.message);
  }
  for (const [file, messages] of Object.entries(byFile)) {
    console.log(`  ${file}`);
    for (const msg of messages) console.log(`    - ${msg}`);
  }
}

printFindings('ERRORS',   errors);
printFindings('WARNINGS', warnings);
printFindings('UNVERIFIED (outside the brain; never an error)', unverified);

if (isStore) console.log(`\n${storeNodeCount()} nodes in store \`${path.basename(brainRoot)}\``);

const totalErrors   = errors.length;
const totalWarnings = warnings.length;

// ---------------------------------------------------------------------------
// Retrieval-readiness report (advisory — NEVER gates the exit code)
// ---------------------------------------------------------------------------
// Structural green (0 errors) does not prove the brain can answer anything.
// This block reports the SHARED knowledge-scoped, MOC-excluded edge universe
// (tools/lib/brain-graph.js — identical to graph.js) so check.js and the graph
// viz never disagree on the topology.

function printRetrievalReadiness() {
  let g;
  try {
    g = buildBrainGraph(brainRoot, manifest);
  } catch (e) {
    console.log(`\nRetrieval-readiness: (skipped — ${e.message})`);
    return;
  }

  const nodes        = g.nodeCount;
  const edges        = g.edgeCount;
  const orphans      = g.orphanCount;
  const epn          = g.edgesPerNode;         // undirected edgeList.length / nodeCount
  const mocReachable = g.mocReachableCount;
  const orphanRatio  = nodes > 0 ? orphans / nodes : 0;

  const epnStr = nodes > 0 ? epn.toFixed(2) : 'n/a';
  const orphanPctStr = nodes > 0 ? (orphanRatio * 100).toFixed(0) + '%' : 'n/a';

  console.log('\nRetrieval-readiness (knowledge nodes only; MOC/_index/INDEX/README excluded):');
  console.log(`  Nodes            : ${nodes}`);
  console.log(`  Edges            : ${edges} (undirected, deduped; typed frontmatter edges + body [[wikilinks]])`);
  console.log(`  Orphans          : ${orphans} (degree-0 knowledge nodes; ${orphanPctStr} of nodes)`);
  console.log(`  Edges per node   : ${epnStr}`);
  console.log(`  MOC-reachable    : ${mocReachable} / ${nodes} (linked from INDEX.md or a cluster _index.md)`);
  for (const m of g.mounts) {
    console.log(`  ${m.nodeCount} nodes in mount \`${m.id}\`, ${m.linkCount} link(s) into it from this brain (not in the numbers above)`);
  }

  // ---------------------------------------------------------------------------
  // Graph-health heuristics (v1.3.0 §3) — god-nodes + surprising (cross-cluster)
  // edges. ADVISORY ONLY: WARN-class, never ERROR, never required, NEVER gates
  // the exit code. Emitted only when the brain is structurally clean (0 errors)
  // so they surface as graph-gardening hints, not as noise on a broken brain.
  // Both reuse the SHARED graph `g` (tools/lib/brain-graph.js) — the identical
  // knowledge-scoped, MOC-excluded, undirected-deduped edge/degree universe the
  // /synaptic-audit prose (references/audit.md Steps 4c/4d) defines by hand, so
  // check.js and a by-hand audit always agree. No new parsing, no extra reads.
  if (totalErrors === 0 && nodes > 0) {
    // God-node degree threshold: min(15, 3× median node degree) — whichever lower.
    const degrees = g.nodes.map(n => g.degreeOf[n.id] || 0).sort((x, y) => x - y);
    const mid = Math.floor(degrees.length / 2);
    const median = degrees.length % 2
      ? degrees[mid]
      : (degrees[mid - 1] + degrees[mid]) / 2;
    // "whichever lower" — but a median of 0 (very sparse brain) makes 3× median = 0,
    // which would flag every connected node; guard so the 3× rule only tightens the
    // absolute 15 when the median is a meaningful (>=1) signal. A threshold below 2 is
    // never useful (it would flag ordinary 2-edge nodes), so floor the effective bar at 2.
    const godThreshold = median >= 1 ? Math.max(2, Math.min(15, 3 * median)) : 15;
    const godNodes = g.nodes
      .filter(n => (g.degreeOf[n.id] || 0) >= godThreshold)
      .sort((a, b) => (g.degreeOf[b.id] || 0) - (g.degreeOf[a.id] || 0));

    // Surprising edges: endpoints in different top-level knowledge/ clusters.
    const crossClusterEdges = g.edgeList.filter(e => {
      const na = g.nodeById[e.a];
      const nb = g.nodeById[e.b];
      return na && nb && na.cluster !== nb.cluster;
    });

    if (godNodes.length || crossClusterEdges.length) {
      console.log('');
      console.log('  Graph-health (advisory — WARN only; run /synaptic-maintain weave to confirm/split; ' +
        'does NOT fail the check):');
      console.log(`  God-nodes        : ${godNodes.length} ` +
        `(degree >= ${godThreshold} = min(15, 3x median ${median}))`);
      for (const n of godNodes.slice(0, 10)) {
        const rel = isStore ? path.relative(brainRoot, n.filePath).replace(/\\/g, '/')
          : n.cluster ? `knowledge/${n.cluster}/${n.id}.md` : `knowledge/${n.id}.md`;
        console.log(`    - ${rel} — degree ${g.degreeOf[n.id]} ` +
          '(candidate to split into atomic sub-nodes, or a legitimate hub — confirm)');
      }
      console.log(`  Surprising edges : ${crossClusterEdges.length} ` +
        '(cross-cluster; high-value multi-hop links — confirm or fix a mis-file. ' +
        'No auto-discovery: edges are authored, not inferred.)');
      for (const e of crossClusterEdges.slice(0, 10)) {
        const ca = g.nodeById[e.a].cluster || '(root)';
        const cb = g.nodeById[e.b].cluster || '(root)';
        console.log(`    - ${e.a} --[${e.type}]-- ${e.b}  (${ca} <-> ${cb})`);
      }
    }
  }

  // "structural-green != retrieval-green" caveat — printed only when the brain
  // is structurally clean (0 errors) yet a retrieval-risk heuristic trips.
  // Advisory only: it never changes the exit code.
  const heuristicTrips = nodes > 0 && (orphanRatio > 0.20 || epn < 0.5);
  if (totalErrors === 0 && heuristicTrips) {
    console.log('');
    console.log('  CAVEAT: structural-green != retrieval-green.');
    console.log('  0 errors, but this brain shows low connectivity ' +
      `(orphan ratio ${orphanPctStr} > 20% OR edges/node ${epnStr} < 0.5).`);
    console.log('  A brain can pass every structural check and still be hard to retrieve from.');
    console.log('  Run /synaptic-maintain weave to author missing edges, and do a retrieval drill ' +
      '(BRAIN -> INDEX -> cluster _index -> node). This is advisory; it does NOT fail the check.');
  }
}

printRetrievalReadiness();

// A store is linted as its owner would: by its own run, so nothing of the brain's layout leaks in.
let failedMounts = 0;
for (const m of deep ? manifest.mounts : []) {
  const run = spawnSync(process.execPath, [__filename, m.root], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (run.status !== 0) failedMounts++;
  console.log(`\nMount \`${m.id}\` (--deep):`);
  console.log(`${run.stdout || ''}${run.stderr || ''}`.trim().replace(/^(?=.)/gm, '  '));
  if (run.status === null) console.log(`  the check did not finish: ${run.error ? run.error.message : run.signal}`);
}

console.log(`\nSummary: ${totalErrors} error(s), ${totalWarnings} warning(s)` +
  (unverified.length ? `, ${unverified.length} unverified` : '') +
  (failedMounts ? `, ${failedMounts} mount${failedMounts > 1 ? 's' : ''} failed` : ''));

// Not process.exit(): it drops what a pipe has not taken yet, which cuts a long report short.
process.exitCode = totalErrors > 0 || failedMounts > 0 ? 1 : 0;
