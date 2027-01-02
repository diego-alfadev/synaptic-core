> **Internal engineering history log (v1.6–v1.7).** Kept for provenance only — not user documentation. Note: references to `strategy/specs/` point to external workspace notes outside this repository.

# Simplification ledger

> Every move, removal or rewording made by the simplification round (branch `feat/v1.6.0-simplify`).
> Non-destructive rule: text moves to a single home and leaves a one-line pointer; removed features go
> to `docs/parked/`. Token figures are bytes/4 estimates.
> **Sizes are LF-normalised bytes** (`git show <rev>:<path> | wc -c`, or `tr -d '\r' < file | wc -c`).
> A Windows working copy with `core.autocrlf=true` reads ~1–2% larger (SKILL.md: 60,869 B CRLF =
> 60,064 B LF), so do not compare against CRLF figures.
> Status values: `done` (tested or reviewed), `needs-CI` (needs Node or another platform to verify),
> `parked` (blocked, with the reason).

## Always-loaded baseline (`standalone/synaptic/` at `63e7194`, LF bytes)

| Item | Bytes |
|---|---|
| `SKILL.md` (loaded by every command) | 60,064 (805 lines) |
| `templates/BRAIN.md` (the boot read in every brain) | 7,558 (116 lines) |
| `references/` (11 files) | 179,023 |
| `templates/` (17 files) | 42,660 |
| Whole bundle (30 files) | 282,568 |

## Entries

| # | Item | What changed | Where it went | Bytes before → after (LF) | Status |
|---|---|---|---|---|---|
| Q1-D3 | BRAIN.md floor wording + line budget | Breadcrumbs re-described as a best-effort instruction; the activity marker named as the only mechanical floor and added to the layered table; the retracted "never breadcrumb-empty / closes issue #2" claim removed (not moved: it is false since 1.5.0). The `## Commands` section folded into one `**Commands:**` line under Session Start; the two intro blockquotes merged. Same correction in `SKILL.md` (Round 1b, §d bullet), `consolidate.md:28`, the recipe, `docs/concepts/capture-and-consolidation.md` + its `_index.md` line. | in place | BRAIN.md 7,558 → 7,704 (116 → 108 lines) | done |
| Q1-D4 | PreCompact "run consolidate" | `SKILL.md` layer (b)/(d) rows, Self-Wire d.2, the structured-summary note and the Cursor row; BRAIN.md table; recipe table/heading text; concept doc: "flush / run `/synaptic-consolidate`" → "prints a reminder". Script output strings untouched. | in place | — | done |
| Q1-D5 | MIGRATION_DONE check.js gates | Phases M, C, V.1 and the `upgrade-to-v1.md` phase-commit list accept the manual Phase V greps and ask which check ran. | in place | MIGRATION_DONE 7,745 → 8,248 | done |
| Q1-D6 | Stub placement | Claude Code stubs follow the skill's install scope (project skill → project stubs). New drift step 4b offers to move pre-1.6 user-level stubs, record-listed only. Note that project stubs are committed like the project skill. | `command-discovery.md`, `SKILL.md` Layer 2 | command-discovery 7,905 → 8,946 | done |
| Q1-D7 | `.gitkeep` manifest check | Self-install non-empty check exempts 0-byte `.gitkeep` placeholders. | `SKILL.md` bootstrap step 4 | — | done |
| Q2-X10 | `harness/skills/` out of CORE (closes D2) | Self-Wire c.6 (install `harness/skills/*` at boot) replaced by "install nothing executable from the brain". Template `templates/harness/skills/README.md` **moved** to `docs/parked/harness-skills.md` with a PARKED banner (why, what changed, how to revive). MANIFEST 29 → 28. Init layout tree, BRAIN.md Brain Map, matrioshka tree, navigation-and-planes, PITCH, ROADMAP, ADR-003 (struck through + superseded note), content-is-data clause: "project skills" dropped. Upgrade C9 + AGENT runbook + MIGRATION_DONE: legacy custom skills preserved **inert**, dir created only if any exist. `tools/migrate.js` no longer creates an empty `harness/skills/` (one-line removal; **needs-CI** to execute). | `docs/parked/harness-skills.md` | `templates/` 43,309 → 41,570; SKILL.md 60,511 → 60,555 | done (migrate.js line: needs-CI) |

## Notes per item

- **Q1:** `SKILL.md` 60,064 → 60,511 (+447). These are correctness fixes; they were never meant to
  shrink anything.
- **Q3-D1:** A.1 dedup — one `awk` (sh) / one `[regex]::Matches` (PS) read of the journal, skip when the
  last `breadcrumb: touched` line lists the same files. Tests: bash 40 → 43, PS 43 → 46; the 3 new
  cases per shell fail against the pre-fix recipe (PS checked by running the new suite against
  `git show HEAD:recipes/…` in a scratch tree). Recipe 23,042 → 23,722 B (LF).
- **Q3-X3:** A.0 ledger privacy. Line shape `<ts> <event>` → `<event>`; file name `<host>-<date>` →
  `<12-hex SHA-256 of the lower-cased host>-<date>`; hooks write `_activity/.gitignore` (`*`,
  `!.gitignore`), replacing init's `.gitkeep`. Readers (audit Step 9b, consolidate Journal Trim,
  SKILL §d) count the last field, so pre-1.6 files stay valid. Upgrade v1.5.0 addendum gains a v1.6
  bullet (`git rm --cached` offer, with OK). Boundary doc gains a capture-hooks row. Tests: bash
  43 → 45, PS 46 → 48 (+ 4 changed assertions per shell, + a real sh↔PS same-file test); red first
  (bash 7/45, PS 6/48 failed). SKILL.md 60555 → 61642 B.
- **Q3-X12:** cadence rule written once in `templates/BRAIN.md` (decision points + boundary summary
  where the hook writes breadcrumbs; per meaningful turn otherwise). The two "provisional cadence"
  notes in `SKILL.md` (§d honest limits) and `consolidate.md` replaced by a 3-line pointer each.
- **Q3 review:** GO after fixes. Fixed: two stale `<host>-<date>` names in SKILL.md; X12 wording
  in SKILL (a) row, Round 1b, the concept doc; committed-turn gap (agent writes the line itself);
  `hostname` missing → `uname -n`, else the literal `host` (no shared empty-string hash); PS
  one-liner falls back to `[Net.Dns]::GetHostName()`; cross-shell test also runs under `pwsh` and
  reports when skipped; raw-host test checks the name prefix (hex-only host names); `git -C`
  for the `rm --cached` offer; audit counts `*.log` day-files; CHANGELOG wording (unsalted token,
  mtime timing, the 15-character split, dedup by file list). Suites: bash 45/45, PS 48/48.
- **Q4-X4/S4/S5:** one drift/fingerprint primitive in the new `references/fingerprint.md` (5,547 B,
  on demand). **Moved there** from consolidate Step 4 (the anchored `git hash-object` command and its
  caveats, replaced by a pointer: consolidate 29,000 → 28,218 B) and audit's drift paragraph (33,726 →
  33,345 B). **Repointed:** ingest, command-discovery `<sot-hash>`, upgrade content-conservation,
  convert-to-global AC2.2, MIGRATION_DONE, the AGENT runbook. Git brains drop `content_hash` (the drift
  signal is the raw file's last commit vs its node's, `%ct`); others record `sha256-lf:`. The v1.5.1
  CHANGELOG lines that taught the old command are marked superseded, not deleted. Tests: bash 45 → 53,
  PS 48 → 55, including a real sh = PS parity loop over 6 fixtures and a fixed known answer
  (`911169ddaaf1`). Review: NO-GO (day-granular `updated:` rule, missing tracked-check command,
  leftover docs, quoting); all fixed.
- **Q5-X6:** CORE-floor / CORE-host stated once (new subsection in the matrioshka doc, 13,171 →
  14,421 B). **Collapsed to pointers** in `SKILL.md` §d: the "(Host coverage … UNVERIFIED …)" note
  (removed; the per-host table already says it), the Self-Wire step-4 honesty paragraph and the
  honest-limits bullets 2–3 (shortened). Nothing parked.
- **Q5-X11:** "default-load set / lazy-pull / load-priority" wording removed from SKILL.md Lifecycle
  axis, `templates/templates/node.md`, consolidate (status/lifecycle table + interaction rules),
  audit (Step 1a note, typo step), handover, day-one, BRAIN.md step 4, the concept doc (rewritten
  middle; also fixes the carried defect "status-vs-lifecycle.md:68 uses `archived` as a lifecycle
  value") and the concepts index line. SKILL.md keeps a one-line "dropped — X11" note.
- **Q5-Δ8:** MOC routing-text rule written once in consolidate Step 4; templates (`INDEX.md`,
  `example-cluster/_index.md`) and day-one point to it; audit Step 4 gains an advisory check with
  two CORE-host grep one-liners.
- **Q5 sizes (LF):** SKILL.md 61,843 → 60,725 (−1,118, always-loaded); handover 7,210 → 7,079;
  concept doc 7,437 → 7,153; audit 33,345 → 33,795 (+ the Δ8 check); consolidate 28,218 → 28,469.
- **Q5 review:** NO-GO → fixed. Leftover X11 phrases (consolidate, handover table, ROADMAP);
  Δ8 contradictions in `templates/templates/node.md`, `playbook.md`, upgrade C-step MOC rebuild,
  ROADMAP, PITCH (factual: `description` no longer feeds the MOC line), matrioshka table; CORE-floor
  row no longer claims the non-empty-capture guarantee (that one is CORE-host, the (a0) "mechanical
  floor"); audit greps restricted to `INDEX.md`/`_index.md`, backtick and `-`/`*` bullet forms,
  UTF-8 locale note, tested on a fixture; concept-doc corner row `dormant`+`archived`; SKILL.md
  pointer self-contained (docs/ is not in the bundle). A person's name used as a codename for "a real
  run" removed from the bundle and from two `tools/check.js` comments (historical CHANGELOG entries
  left as they are). **Net bytes:** always-loaded SKILL.md −~1.1 KB; repo total slightly up.
- **Q6-X7:** verb fold. Public menu 9 → 6 (+1 routine, +2 deprecated aliases for one minor).
  `SKILL.md` frontmatter trigger list, bridge Commands line, Cursor shim, Operations table (weave and
  synthesize rows **moved** into the maintain row as named passes; upgrade row **moved** to a new
  "Routine and aliases" table with the two alias rows); init row routes older brains to the upgrade
  routine. `maintain.md` gains an Invocation paragraph. `weave.md` / `synthesize.md` keep their
  procedures, re-headed as passes; synthesize's general safety bullets and weave's deletion-ledger
  paragraph **replaced by pointers** to maintain's CORE-safety contract. `command-discovery.md`: which
  rows get stubs, alias-stub body, drift check keyed on the tables (not `references/*.md`). Every
  in-procedure `/synaptic-weave` / `/synaptic-synthesize` reference repointed (audit routing, consolidate,
  upgrade, MIGRATION_DONE, recipe cadence output + table, concept docs, README, tools/README,
  verb-contract note). Sizes (LF): SKILL.md 60,748 → 61,205 (+457: the routine/alias table; Q8 moves
  it out); synthesize 8,192 → 8,088; weave 8,416 → 8,483; maintain 8,177 → 8,698; command-discovery
  8,997 → 9,754.
- **Q6 review (3 lenses + refuter):** token, host and contract lenses each NO-GO (one claimed
  blocker: no argument pass-through in the stub body). The refuter narrowed everything to five fixes,
  all applied: a named pass uses the latest audit findings or scans only what it needs (never loads
  audit.md); the sweep's steps 4–5 say "the synthesize/weave pass" (no self-reference); the maintain
  summary names the passes; stub bodies gain an argument clause (`$ARGUMENTS` in Claude Code; other
  hosts UNVERIFIED) and the bridge is generated from the Operations rows + the routine row via the
  Reference column; init **offers** the upgrade routine (it never silently ran it). User-facing
  alias mentions repointed: `tools/check.js` advisories (two output strings; **needs-CI**), both
  v0.3→v1 runbooks, ROADMAP's forward-looking lines. Dropped by the refuter: the "1.6 aliases" bytes
  in the skill description (trigger vocabulary), a hand-authored "Deprecated" menu prefix (breaks the
  no-hand-authored-description rule), historical docs.
- **Q7-S2/S3:** new `references/contract.md` (9,026 B, on demand). **Moved there:** SKILL.md
  "Lifecycle axis" body (verbatim; SKILL.md 61,294 → 58,310, always-loaded −2,984), consolidate's
  `status` vs `lifecycle` table + interaction rules (consolidate 28,502 → 26,560), audit Step 1b's
  value-semantics bullets (34,232 → 33,975), the node template's lifecycle comment block (5,005 →
  4,348). Each leaves a pointer. **Written once there:** the field table, typed-edge vocabulary,
  and the default Autonomy Tiers table (a copy of the template's) with the precedence rule; the
  brain's `harness/guardrails.md` keeps its table and gains a one-line "this copy wins" note (5,256
  → 5,434); consolidate and maintain name the default. Operational restatements kept on purpose:
  audit Step 1a/1b's token lists (they are the checks) and handover's include/flag table (its own
  behaviour). MANIFEST 29 → 30. **Not cut (needs Diego, n=1 evidence):** `true_since` / `learned_on` /
  `confidence` have no reader; the review suggested checking a colleague's brain first.
- **Q7 review:** NO-GO → fixed. Precedence no longer lets the default loosen a stricter brain
  (brain table governs entirely; unnamed action = propose-then-approve; default only for table-less
  brains). Dangling/stale pointers (consolidate 3a, audit Step 1a, handover) → `contract.md` §2/§3.
  Typed-edge vocabulary: contract §4 now points to weave.md's existing single source instead of
  restating it. Node template keeps three gloss lines for skill-less agents. The always-deployed
  guardrails note shortened to "This table wins over any skill default." `updated:` row no longer
  generalises a migration-only rule. New bash test: tier default = template table (checked to fail
  on a mutated copy). Known drift risk, accepted: `docs/concepts/status-vs-lifecycle.md` is a
  human-facing copy of contract §1–3 outside the bundle.
- **Q8-S1/S6:** SKILL.md split. **Moved verbatim** (headings adjusted, internal "above/below/this
  file" references repointed):
  - lines "Compat-check" + "Host-setup detection" → new `references/host-setup.md` (5,730 B);
  - "Onboarding Interview", "Generate", "Harness Self-Wire" §a–c, §e, §f → new `references/init.md`
    (19,787 B, with a §d pointer);
  - §d "Capture mechanism" → new `references/capture-hooks.md`, plus consolidate's "Journal Breadcrumb
    Contract" (consolidate keeps a 5-line pointer) and audit Step 9b's rationale (audit keeps the
    rules) — 28,125 B.

  SKILL.md keeps frontmatter, bootstrap (must stay: it is the only file a URL-only install has),
  Detect on Load, a compat-check paragraph, host-setup / lifecycle / self-wire pointers, Operations.
  External pointers repointed (audit, consolidate, upgrade-to-v1, convert-to-global, AGENT runbook,
  ADR-003, tools/README). Tests: extraction path → `capture-hooks.md`; the PS encoding guard covers
  both SKILL.md and capture-hooks.md. MANIFEST 30 → 33.

  | Item (LF bytes) | Before (`9f90780`) | After |
  |---|---|---|
  | `SKILL.md` (every command) | 58,310 | 11,832 |
  | consolidate path (SKILL + consolidate) | 84,883 | 35,578 |
  | audit path (SKILL + audit) | 92,286 | 44,929 |
  | maintain sweep (SKILL + maintain + audit + consolidate + weave + synthesize) | ~144 KB | ~94 KB |
  | init path (SKILL + init + host-setup + capture-hooks) | 58,310 | 65,474 |
  | bundle total | 282,568 at round start | 300,272 (34 files) |

  **"Files alone still boot, capture and retrieve" check: pass.** A skill-less agent reads only
  `BRAIN.md` (unchanged contract text), captures through its breadcrumb section, retrieves through
  `knowledge/INDEX.md` → `_index.md`; nothing on that path reads SKILL.md or the moved references.
- **Q8 review (3 lenses: contract, tokens, host — all GO with should-fixes):** losslessness checked
  by script (every non-blank old SKILL.md line present or an explained repoint). Fixed: plain
  `summary:` lines for the three new files (no "/synaptic-init —" prefix or "moved" tail leaking into
  the bridge/menu), one-line headers instead of provenance blockquotes, Layer-1 derivation uses the
  **first** Reference-column file; core SKILL.md says paths are skill-folder-relative, names
  `references/init.md` on the no-brain leaf and in bootstrap step 5, and restores the compat-check
  "missing → assume compatible" meaning; host-setup's header admits the boot-time warning read;
  upgrade-to-v1 (canonical host-setup procedure, Self-Wire §c), consolidate (breadcrumb pointer),
  capture-hooks self-pointers, tests/README, ci.yml comment, PS guard label repointed. Token lens:
  audit Step 9b now carries the ~300 B host-token formula inline, and its and consolidate's pointers
  into capture-hooks are marked optional (audit stays at ~45 KB, not ~73 KB). Not done (lens nits, Q8
  scope kept): further core trims (REACH paragraph, Operations column) ~3 KB; init's +7 KB. No
  separate refuter: no lens returned NO-GO.
- **Q9-S7 + K1 (Engram lessons):** recipe A.2 + A.3 **merged** into one `synaptic-pending` script per
  shell (modes `rescue` | `compact`); A.3 heading kept as a one-paragraph pointer. **Removed:** the
  PreCompact / SessionEnd reminder (nothing parked: the behaviour moves to `SessionStart`
  `compact`; the decision and its evidence are recorded in recipe A.2). PowerShell gains the rescue.
  PS 5.1 `[ ]`-cwd defect **reproduced** (location = `$PSHOME`, brain not found) and fixed in A.0, A.1
  and A.2 by resolving against `[Environment]::CurrentDirectory`. Tests: one fixture table
  (`tests/capture-floor/pending-cases.txt`, 12 cases) run by both suites; old per-shell A.2/A.3 cases
  folded into it; git-only and chain cases kept. Docs aligned: recipe layer table + host table +
  A.4 registration, capture-hooks (b)/(d) rows + deploy step 3 + per-host list, BRAIN.md template
  table (107 lines), concept doc. **Not done (to the K1 spec, Q12c):** the liveness model
  (no rescue offer for a playground the current session owns), SubagentStop Key-Learnings harvest,
  the `_degraded` marker.
- **Q9 review (host GO; contract NO-GO → fixed):** capture-hooks deploy steps 1–2 now wire only
  `Stop` + `SessionStart` and name the recipe scripts and the matcher split; layer counts (a)–(c);
  boot marker = startup/resume/clear only, stated in capture-hooks, upgrade-to-v1 and the recipe;
  **new v1.6 hook-shape upgrade bullet** (remove PreCompact/SessionEnd/old rescue entries and script
  files, split SessionStart, deploy the PS pending script, audit straddle note) + audit Step 9b
  straddle sentence; recipe hedged ("from the hook docs and Engram's plugin source, not measured";
  plain stdout vs `additionalContext`); stale "four events / bonus / reminders" wording; BRAIN.md
  boundary defined, "Wrap-up OFFER", heading; README / concept doc "the next boot's rescue offers it";
  tests/README; audit Step 9 wording; CHANGELOG supersede note over the 1.5.1 notes. Tests: `pgfile`
  row (restores lost PS coverage), row-count assertion + unknown-expect failure in both suites, an A.1
  `[ ]` git case; A.1's `Set-Location` only when the fallback brain exists. No separate refuter: the
  blockers were text gaps verified line by line.
- **Q10-X1a/H1 (Claude Code only):** new `references/init.md` §a2 (detect project `CLAUDE.md` /
  `CLAUDE.local.md`; ask; write or replace the 4-line `SYNAPTIC-BOOT` block; record; removable),
  replacing the "Do not touch CLAUDE.md" line there and in `upgrade-to-v1.md` (which also gains step 4
  of the v1.6 hook bullet). Bridge template (init §a + upgrade's canonical copy) gains one
  `Boot check:` line (8 → 9 lines). New audit **Step 10b** (boot proof: mechanical precondition +
  fresh-session check; `wired: proven|unproven`). SKILL.md Detect-on-Load "wired?" condition includes
  the boot block. ADR-002 guarantee amended in place (two italic notes; original text kept).
  convert-to-global removes the block. Sizes: init 19,638 → 21,774; audit 33,405 → 34,488; SKILL.md
  12,076 → 12,168. The canary answers from the bridge alone (brain path), not the design note's
  "schema_version + journal path" (that needs a file read, which defeats the test) — flagged for Diego.
- **Q10 review (contract NO-GO, host GO-with-fixes → fixed):** the canary carried a brain path any
  file read could supply → now a per-install **nonce** (`SYNAPTIC-BOOT-OK <nonce>`), proven only by a
  first message in a new session (or `claude -p`), never inside the audit session; **reach gate**
  (project-reach brains only; global/seat/private skipped, leak rule respected); detection covers
  `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md` and respects an existing `@AGENTS.md` import
  (`boot: user-import`, this workspace's own case); no CLAUDE file → `boot: native, wired: expected`;
  cost disclosed in the approval prompt; append mechanics (trailing newline, blank line, keep EOL);
  `boot: declined` remembered; record schema in init "Record the wiring"; cleanup bullet in
  command-discovery (uninstall / downgrade / convert); double-load note; premise hedged and sourced
  (Claude Code memory docs, read 2026-11-01; the host lens could not confirm it from memory). Audit
  Step 10b: static check first (`expected`), then the new-session probe. CHANGELOG/ADR overclaims
  narrowed to "Claude Code with a project CLAUDE.md". No separate refuter: both lenses agreed.
- **Q11 — carried defects (no Node), per item:**

  | Carried item (backlog) | Outcome |
  |---|---|
  | check.js / audit flag `status: archived` as stale after 90 days | **done**: audit Step 1 skips archived; `tools/check.js` skips them too (post-loop commit; test written, **needs-CI** to run) |
  | `tools/graph.js` tests `lifecycle === "archived"` (never matches) | **done**: the filter tests `status`, carried into the page data (post-loop commit; test written, **needs-CI** to run) |
  | archived nodes default-load; unmarked `_index.md` line | default-load gone (Q5, X11); MOC suffix ` (archived — superseded by [[x]])` written in `contract.md` §2 — **done** |
  | `TBD` content_hash backfill records a later hash | **done** (`fingerprint.md`: `> Changed <date>: content_hash backfilled`) |
  | supersedes target still active / archived with no inbound supersedes | **done** (audit Step 1 advisory) |
  | residual CRLF hash edge case on `autocrlf=true` clones | **obsolete** (Q4: git brains no longer hash; `sha256-lf` strips CR) |
  | upgrade "All versions: no `_migration-staging/`" vs keep-staging; C12 deletes at end of Phase C | **done** (box open until after the soak; C12 = delete LAST) |
  | questions outside guided mode's ONLY list (C2 playground question; "present each change"; AGENT "STOP and ask") | **done** for C2 (interactive only); the other two no longer exist in the text |
  | C2 stale worklines "autonomous: discard + log" | **done** (never delete; move to staging, pending owner) |
  | AGENT runbook v0.3-only / "lands you on v1.3.0" | **done** (header says current engine; upgrade-to-v1 scopes it to v0.3 sources) |
  | Phase M step M3 writes the bridge into project AGENTS.md for every topology | **done** (carrier follows the topology; leak rule) |
  | behaviour-placement lines name CLAUDE.md | **no change needed**: they tell the user where persona lives (their own file); the v1.6 boot adapter is the only Synaptic write there |
  | status-vs-lifecycle `archived` as a lifecycle value | **done in Q5** |
  | handover "Owns" includes almost every node; order not fixed; a named real run | **done** (explicit tags only; fixed order); the named run was removed in Q5 |
  | audit repository-caused note / CHANGELOG recompute line | **obsolete** (Q4 replaced the hash command) |
  | placeholder drift `{filename.ext}` vs `<filename>` | **obsolete** (the command lives in `fingerprint.md` with its own placeholders) |
  | release task: bump SKILL.md `version:` | **release step** (left for the release commit; see the report) |
- **Q11 review (NO-GO → fixed):** my ledger claimed two off-list questions "no longer exist": they did
  (upgrade-to-v1 "present each proposed change", AGENT runbook "STOP and ask") → now scoped to
  interactive mode, guided asks only its listed questions; the Phase C "deletes staging as its final
  step" lines (upgrade :307, :447, commit list, AGENT runbook commit 3) now say "LAST, after the soak".
  Also: audit Step 1 notes check.js still warns on archived nodes until its fix lands; M3 adds the
  absolute-path rule and the no-carrier case; handover summary + Key-decisions order made
  deterministic; contract archived suffix is a SHOULD; consolidate's supersede step applies it;
  UPGRADE-v1.x doc header. The table row "the other two no longer exist" above is superseded by this
  entry.
- **Post-loop (2026-11-02, after Diego's X10 answer):**
  - Node fixes written with tests (`tools/check.js` archived staleness; `tools/graph.js` archived
    filter keys on `status`); review GO by inspection; **needs-CI** to run. Audit Step 1's "check.js
    still warns" sentence removed.
  - User-skill guard: one rule in `references/command-discovery.md` Cleanup (record-listed +
    `synaptic` name + provenance line); conflict-copy cleanup narrowed to `synaptic-*-DESKTOP-*` in
    command-discovery, init, host-setup and upgrade-to-v1. Nothing removed. Portability of users'
    skills (registry, own skills repo) is a v1.7 spec, not built.

## v1.7.0 round (loop 2, branch `feat/v1.7.0-work-items`, base `release/v1.6.0` = `4e420ad`)

Same rules as above: one home per text, pointers, nothing deleted without a parked copy. Specs:
`strategy/specs/v1.7-*.md` in the workspace (not in this repo). Defaults relied on: decisions Round 5.

| # | Item | What changed | Where | Status |
|---|---|---|---|---|
| R1-K1 | Hook liveness + `_degraded` | `synaptic-pending` gains `beat` (Stop) and `end` (SessionEnd, silent); liveness files `.live/<sid>` (last-seen signature), `.ended/<sid>`, `.owner` (signature + claimants) under `journal/_activity/`; rescue never offers a session its own work, is quiet while a live claimant holds the unchanged state, offers otherwise; TTL 2 h; a claimant re-claims at its next beat/rescue (parallel Stop hooks). A.1/A.2 write one `_degraded` line on a failed write; the next rescue prints it once. SessionEnd wired again (silent, 10 s `timeout`); SessionStart one entry per source incl. `fork` (Round 5 default 4). SubagentStop harvest specified only (A.5, off). Audit reports `HOOK-DEGRADED`; consolidate's rollup leaves liveness files alone; upgrade has a v1.7 bullet. | recipe A.2/A.4/A.5, `capture-hooks.md`, `audit.md`, `consolidate.md`, `upgrade-to-v1.md`, `templates/BRAIN.md` (one cell) | done |
| R2-T1/T2/P1 | Work items, format | Contract §6 (one home): index + folder-per-item shape for `proposals/` and `tasks/`, ids `P<n>`/`T<n>` per brain (Round 5 default 2), status vocabulary, resume test as the playground gate (workflow-neutral, T1), `tasks.md` skeleton, `scratch/` rule, SRC-1 read-in-place, playground registry moves to `tasks/INDEX.md` (journal list kept for older brains). New templates: `templates/task-index.md`, `proposal-index.md`, `tasks.md`, `playgrounds/.gitignore`; MANIFEST updated. Playground README, journal template and BRAIN.md Brain Map (108 lines) point at the index. Consolidate reads Key Learnings first, skips unreferenced `scratch/`, closes rows; audit Step 9 (a) uses the index, new (d) integrity checks. Init tree and an upgrade bullet (offer the move, never forced). | `contract.md`, templates, `consolidate.md`, `audit.md`, `init.md`, `upgrade-to-v1.md` | done |
| R4 | Proposal → task promotion | Contract §6 gains the one *Promotion* procedure: owner approves each promotion or drop (PROPOSE-THEN-APPROVE); next free `T<n>`, task row `from: P<n>` with `home` `inline` (or the proposal's folder) unless the resume test fails, proposal `[x]` + `to: T<n>` + task id as proof in `note`, `updated` on both; never renumber or delete; promotion approves no work. Tier rows added identically to contract §5 and `templates/harness/guardrails.md` (S3 parity test). Consolidate's Candidate route and "Proposals and tasks" point at §6 and list candidates to promote, never promote. Audit Step 9 (d) unchanged (no contradiction). Fixture `tests/capture-floor/fixtures/promotion/` + a provenance check and a broken-pair control in both suites. | `contract.md`, `guardrails.md`, `consolidate.md`, `proposal-index.md`, `tests/capture-floor/` | done |

Not done in R1 (spec §2.3, §2.5): no boot-proof hook (Round 5 default 3: the nonce stays the only
proof); the PowerShell launcher hardening (`SystemRoot`-qualified path, `-NonInteractive`, UTF-8 console)
and `-EncodedCommand` (default 5: not adopted) are left for the host-adapter item. Relative hook paths
in A.4 vs `$CLAUDE_PROJECT_DIR` (review F8, pre-existing) are left for R6(a).
# Local B+C checkpoint — 2026-11-07

- Preserve built K1/work-item routing; no destructive branch operation or automatic parked-branch merge.
- Recover R3 as a runtime-free procedure; leave the dual-shell script on its existing parked ref.
- Recover R5's registry intent with inert recovery text and file-read-only audit; source-ref/plugin
  evidence remains unknown unless established. No skill code is installed from a brain.
- Fix scratch lint and work-item export with red-first executable regressions; tighten task-id proof
  boundaries and reciprocal provenance diagnostics.
- Reuse canonical graph/metadata parsing, replace the inspection-only spike contract/cache, and add
  independent golden conformance before retrieval/CLI/MCP. No external QMD code is copied.
- Add offline benchmark controls and adapter procedures. No model batch, user/global installation,
  live-host compatibility assertion, schema migration or release performed.
