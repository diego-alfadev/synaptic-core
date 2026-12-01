# check.js warnings that consumers cannot fix well

## Objective

Three `tools/check.js` warnings that a real consumer brain (engine 1.8.1) can only
silence by duplicating data, deleting useful content or cleaning host junk. Each is a check or
template gap, not a brain defect.

## Status

Reported 2026-11-28 from a consumer brain check (0 errors, 17 warnings; these three cover 14 of
them). C1 and C2 tracked as Plane SYN-1, in progress 2026-11-30 on branch
`fix/SYN-1-check-consumer-warnings` (not yet pushed). C3 stays in the backlog: it needs a design
choice.

## Tasks

- [x] C1 — References with their own index. `checkReferences` warns for every file in
  `references/<dir>/` that `references/_index.md` does not name, even when `_index.md` names the
  folder and the folder's `README.md` lists each file (observed: one folder of 12 samples, one
  warning each). Listing them again in `_index.md` duplicates the folder index and drifts with
  every new sample. Candidate: a file counts as indexed when `_index.md` names its folder and that
  folder's `README.md` (or `_index.md`) names the file.
- [x] C2 — OS junk in `references/`. `.DS_Store` (and similar: `Thumbs.db`, `desktop.ini`) is
  warned as an unindexed reference although git ignores it. Candidate: skip a fixed OS-junk list,
  or skip paths the brain's git ignores.
- [ ] C3 — `BRAIN.md` budget vs template. `templates/BRAIN.md` is 110 lines and `BRAIN_BUDGET` is
  110, so any project content (a `capture_policy:` line, a layers paragraph) trips the warning.
  Candidate: trim the template, or set the budget with room above the template length, and add a
  test that keeps the template under budget by a stated margin.
  Observation 2026-11-30: a freshly initialised brain with a few lines of project content
  measured 116 lines against the 110 budget.

## Acceptance

- The consumer brain's 12 sample-folder warnings and its `.DS_Store` warning disappear without editing
  the brain beyond what it already holds.
- A freshly initialised brain plus a few lines of project content stays under the `BRAIN.md`
  budget.
- Each change has a test that feeds the bad case and expects the old warning to be gone, and a
  test that a genuinely unindexed reference still warns.

## SYN-1 resolution (C1, C2)

Route: direct inline (one source file and its test file, already understood).

Implemented in `tools/check.js` `checkReferences()`, commit d7e1bbd
(`fix(check): stop false unindexed-reference warnings (SYN-1)`); the folder `_index.md` case got
its own test in fda2ec8.

Interpretation, as implemented:

- C1 handles only first-level folders under `references/`. `references/_index.md` names a folder
  when the name appears as a whole path segment followed by `/` (`samples/`,
  `references/samples/x.md`), as a Markdown link target (`[S](samples)`, `[S](./samples)`) or as a
  wikilink target (`[[samples]]`, `[[references/samples|S]]`). A substring of another name
  (`old-samples/`, `samples-old/`) or a bare word in prose (`the samples we keep`) does not.
- Once the folder is named, a file in it is indexed when the folder's `README.md` or `_index.md`
  names it by basename or by its path inside the folder. That match is a plain substring, the
  same rule `_index.md` already used for files; it was not tightened here.
- The folder's own `README.md` counts as indexed once the folder is named: it is the folder's
  index. Nested `_index.md` files were already skipped and still are.
- C2 skips `.DS_Store`, `Thumbs.db` and `desktop.ini` (case-insensitive) anywhere under
  `references/`. The candidate "skip what the brain's git ignores" was not taken: it needs git at
  check time and makes the result depend on the host.

Tests (`tests/tools.test.js`, synthetic fixtures):

- `check.js: a references/ folder named in _index.md whose README lists its files is indexed`
- `check.js: a references/ folder can index its files in its own _index.md instead of a README`
  (added after the fix; a mutation that drops the `_index.md` lookup makes it fail)
- `check.js: a file the folder README does not list still warns`
- `check.js: a folder _index.md names only as part of another name does not index its files`
- `check.js: OS junk under references/ is skipped; a genuinely unindexed reference still warns`

RED observed before the change: the README-indexed, still-warns and OS-junk tests failed. The
substring test is a guard and passed on both versions; the `_index.md` test came after the fix.

Checks, 2026-11-30, macOS:

- `node --check` over `tools/*.js tools/lib/*.js` under Node 24: clean.
- Node 24: `tools` (92/92), `package-release`, `codex-curation`, `vscode-integration`,
  `baseline-floor`, `prepare-release`, `core-conformance`, `cortex`, `mcp`, `bench`: all exit 0.
- Node 22: `tools` 92/92. Node 18 was not available locally; CI covers it.
- `bash tests/capture-floor/run.sh`: 93/93. PowerShell runs were not executed locally.
- Read-only run against the original reproducer brain: unindexed-reference warnings went from
  12 to 0. It held no OS junk file at the time, so C2 is proven by the synthetic test only.

Suggested CHANGELOG line for the next release (`### Fixed`):

> `check.js` no longer warns about files in a `references/<dir>/` folder that `_index.md` names
> and whose own README lists them, nor about `.DS_Store`, `Thumbs.db` or `desktop.ini`.

Native review, 2026-12-01: risk assessed high (`check.js` already starts other processes; this
change adds none). The owner granted consent. Four lenses ran on d7e1bbd..d9c8194; the review was
approved and acknowledged (lineage `review-23b5b37a2d1cf91e`). Non-blocking advisories:
- Three lenses flagged the folder split at `check.js` 841-846 as assuming `/`. That does not hold:
  `rel` is normalised to `/` on line 830, before the split.
- Suggestions only: a magic offset in the test helper `unindexed()`, and the Status section going
  stale after delivery.
