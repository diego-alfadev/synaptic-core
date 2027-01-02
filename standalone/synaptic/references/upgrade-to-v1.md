<!-- summary: Install one verified engine package, reload its procedures, then review baseline-safe host setup; migrate pre-v1 brains via the supervised M→C→V flow only. -->

# /synaptic-upgrade — source-pinned dispatch and migration to v1.0

## Entry dispatcher — apply before the historical migration phases

For entry from an engine older than 1.7.2, the owner must first direct the agent to the selected
complete package's `docs/UPGRADE-TO-1.7.2.AGENT.md`; a 1.7.2 or later engine already carries this
handoff in its installed `/synaptic-upgrade`. A bare old `/synaptic-upgrade` still follows its old
detection order; this new file cannot retroactively replace that behavior. The selected package's
instruction establishes the handoff before the old command runs. Record that entry explicitly.

Follow `references/package-install.md` first: identify the existing brain/schema, host and scope;
stage and verify one immutable source package before selected live writes. Keep its source receipt
and current-state backup. For an already-schema-1.0 brain, this is a light engine/wiring update,
not M→C→V or a knowledge rewrite. Offer the applicable additive changes; preserve stricter rules.

**1.7.2 execution gate (all phases).** The old engine only installs the verified package; reload
the new SKILL.md and references before host detection. If reload is not established, stop after
the file-install report. Never continue an old 1.6 detection or repair procedure against new files.
Then follow `references/host-setup.md`: a leak-safe effective L1 bridge completes baseline setup.
Unknown adapter = `limited`, maximum L1, user-paste only; no settings, MCP or hook writes. Every
external-brain destination requires a supported adapter, exact approved file list, fresh
byte-preserving preimages and rollback, including historical M3/M5 and hook/stub changes below.
Missing proof or a `failed` result never triggers repair. Init/upgrade never request `synaptic ping`
or its one-release `synaptic status` alias. Optional l3/l4 `declined` is terminal until explicit init.

**For an existing VS Code profile**, preserve its recorded harness, carrier, skill location and
runtime/capture/curation/MCP selections. Use its selected helper or reviewed file-only adapter;
do not apply generic AGENTS/CLAUDE defaults or add a second bridge. A missing legacy host record
means baseline evidence only; do not search for or invent that filename.

Only a pre-v1 brain enters the historical migration below. Its canonical `docs/` guides, recipes
and optional `tools/` come from the **same selected package/source commit**. Open them at the
package root; they are not installed inside the standalone skill. Older instructions to fetch the
current/latest engine never override the selected release. If dependencies cannot be obtained,
stop before live writes; do not substitute main. With no Node, use the guide's manual path and
report the checks that real tools could or could not perform.

Neither a completed file update nor the historical wording “fully wired” proves fresh loading,
capture events, MCP discovery or model curation. Report those integration results separately.

> **Canonical runbook:** the authoritative, user-facing v0.3-beta → v1-beta migration runbook is
> **`docs/UPGRADE-v0.3-to-v1.md`**. Point all real migration work there — it is the deliverable the
> 4 production users run. This reference file is the **skill-side companion** that the agent follows
> during the supervised **M → C → V** flow; where the two ever diverge, `docs/UPGRADE-v0.3-to-v1.md`
> governs the knowledge migration. The 1.7.2 entry dispatcher and adapter safety gate above
> govern engine handoff and all host writes, including when an older guide says otherwise.
> Always migrate **on a copy** and **switch only when green** (see below).

---

## v1.1 hardening addendum — read alongside the phases below

> The phase-by-phase body below is correct; these reinforcements close real failure modes surfaced by
> a readiness review (especially for **large** and **team-shared / global** brains). The operational,
> paste-to-your-agent form of all of this is **`docs/UPGRADE-v0.3-to-v1.AGENT.md`** (written for v0.3 sources; for a v0.4 / v0.5 brain follow this file) — prefer driving a
> real migration from there. Where this addendum and the older body differ, **the addendum wins.**

> **Parts.** If `BRAIN.md` has `parts:`, an upgrade creates nothing for a part it leaves out
> (`references/contract.md` §8): without `journal`, no `journal/_activity/` and no hooks; without
> `tasks`, no `playgrounds/.gitignore`. A wiki-only brain keeps its own shorter bridge (`references/init.md`,
> *Wiki-only brain*).

## v1.5.0 addendum — deploy the activity marker (the mechanical capture floor)

> Runs on **every** `/synaptic-upgrade` (and `/synaptic-init`), including the light already-schema-`1.0`
> path. Closes the floor half of issue #2a. No schema bump.

- **Create `journal/_activity/`** in the brain, with a `.gitignore` of `*` + `!.gitignore` (v1.6: the ledger is not committed by default). A bare append to a missing parent
  fails on **both** shells, so a wired-but-never-writing hook would be a *false* floor. The shipped
  one-liner is also self-creating (`mkdir -p` / `New-Item -Force`) — belt and braces, because this is
  precisely the failure class v1.5.0 exists to remove. Resolve the brain root explicitly in the hook
  command; never assume the host's cwd is the brain root.
- **If L4 capture is selected and supported in the approved adapter plan**, deploy the layer-(a0) activity marker per `references/capture-hooks.md` "Deterministic activity marker": wire the
  pinned platform-appropriate one-liner (**UTF-8 no-BOM**; `[IO.File]::AppendAllText` on PowerShell —
  never `>>` (UTF-16LE+BOM) or `Add-Content` (ANSI by default; a BOM with `-Encoding utf8` on 5.1)) to `Stop` (`stop`) and `SessionStart`
  startup / resume / clear / fork (`boot`; never on the `compact` source), writing to `journal/_activity/<host-token>-<YYYY-MM-DD>.log`. Marker-wrapped + idempotent like
  every other hook write.
- **Migrate the boot ledger:** stop emitting the old `- boot:` line into `journal/_current.md`; the boot
  event now lives ONLY in the activity ledger. Existing `- boot:` lines are harmless history and are
  pruned by `/synaptic-consolidate`'s Journal-Trim rollup (which also rolls up old day-files).
- **Report honestly:** state whether the host accepted the (a0) hooks. If it did not (or the host has no
  usable hooks), say plainly that there is **no mechanical floor** on this host, that the
  instruction-layer breadcrumb is best-effort, and that `/synaptic-audit` will report capture-yield as
  **unknown** rather than inferring capture-death. **Do not** repeat the retired pre-v1.5.0 claim that
  the instruction-layer breadcrumb "closes issue #2" on a hook-less host.
- **Host coverage is UNVERIFIED beyond Claude Code** (`references/capture-hooks.md` "Per-host activity marker support")
  — inspect read-only, deploy only through a supported selected adapter, and report; never assert parity.
- **v1.6 privacy of the ledger (re-deploy the hooks).** The new one-liners write `<host-token>-<date>.log`
  with `boot`/`stop`-only lines and add `journal/_activity/.gitignore`. Refresh only selected,
  supported L4 capture through the approved adapter plan; declined or unsupported hosts are skipped.
  Existing `<host>-<date>.log` files stay readable (readers count the last field). If the brain is in
  git and the ledger was committed, offer `git -C "<brain>" rm --cached -- "journal/_activity/*.log"` (files stay on disk)
  and list what it untracks; run it only with the owner's OK. Old raw-host file names age out through
  the Journal-Trim rollup; never rename them silently.
- **v1.6 hook shape (selected supported L4 only).** Inside the `BEGIN:SYNAPTIC-HOOKS` block (or the
  hand-wired entries the host record lists), with the owner's OK:
  1. **Remove** the `PreCompact` entry, the old `SessionEnd` *reminder* entry (`synaptic-consolidate-reminder`) and the old `SessionStart` rescue entry; keep a v1.7 `synaptic-pending end` entry;
     delete the old script files (`synaptic-consolidate-reminder.sh` / `.ps1`, `synaptic-rescue.sh`),
     or the old and new rescue double-fire.
  2. **Split `SessionStart`:** startup / resume / clear → A.0 `boot` + `synaptic-pending rescue`;
     `compact` → `synaptic-pending compact` only (recipe A.2 / A.4; `references/capture-hooks.md`
     deploy step 2). On Windows deploy `synaptic-pending.ps1` too: the rescue now exists there.
  3. **Audit note:** a capture-yield window that straddles this re-deploy counts compactions as
     `boot` before it and not after; report it like the v1.4 → v1.5 straddle (`references/audit.md`
     Step 9b).
  4. **Claude Code with a project `CLAUDE.md`:** include the `SYNAPTIC-BOOT` block only in an
     approved adapter plan (`references/init.md` §a2); record proof as unproven without requesting a ping.
- **v1.7 liveness (selected supported L4 only).** In the approved adapter plan, add `synaptic-pending beat` to `Stop`, chained after the breadcrumb in the same command (recipe A.4); where the host has
  `SessionEnd` (not Cursor; Copilot only in its newer docs), add an entry with `synaptic-pending end` and a
  10 s `timeout` (recipe A.4); elsewhere the heartbeat TTL covers it. Register `SessionStart` once per
  source (startup, resume, clear, fork) instead of one alternation matcher. Replace
  `synaptic-pending.{sh,ps1}` with the v1.7 script. Both new entries are silent. A host that sends no session id keeps the v1.6 rescue; nothing
  to migrate. Never turn on the opt-in SubagentStop harvest (recipe A.5) during an upgrade.
- **v1.7 work items (offer, never forced).** Always, whatever the owner decides below: create
  `playgrounds/.gitignore` with both lines of the shipped template, `*/scratch/` and
  `archive/*/*/scratch/`, or add whichever line an existing file lacks. Closing a playground now moves it
  to `playgrounds/archive/<year>/<id>/`; without the second line, the next commit in a git brain records
  its local-only `scratch/` assets, which cannot be undone without rewriting history. Add the three new
  files to the brain's `templates/` (`task-index.md`, `proposal-index.md`, `tasks.md`).
  When the journal lists active playgrounds, offer to create `tasks/INDEX.md` now: each playground in the journal's *Active playgrounds* list becomes
  an open legacy row (`home: playgrounds/<id>/`, the next free `T<n>`), its folder untouched, and the
  journal keeps one pointer line (`references/contract.md` §6, *Adopting the index in an older brain*).
  If the owner declines, nothing changes until the index is first created: the first task creates it and
  registers the listed playgrounds the same way; the owner can also adopt later by asking. Offer
  the two v1.7 tier additions to the brain's own tier table (AUTO: add a proposal row; PROPOSE-THEN-APPROVE:
  promote or drop a proposal); until the owner accepts, adding a row is proposed, not automatic (§5).

## Host-setup detection — after the new engine reloads

Every explicit init/upgrade uses `references/host-setup.md` after the engine handoff, including
the already-schema-1.0 path. Detection is read-only: resolve brain and effective carrier, read an
existing setup record if known, preserve the selected profile, and report reach, adapter and L1.
Do not search for a missing legacy `<host>.md` or equate its absence with a broken install.
Only a selected supported adapter may propose a deployment; apply its exact approved plan with
fresh byte-preserving preimages and rollback. L1 completes setup; optional levels never block it.
For a pre-v1 brain the same safety gate applies before M→C→V and any external carrier changes.
- **MISCONFIGURED-global (the classic "brain covers only one folder" symptom):** brain reachable at a
  global root but wiring found only at project level → **flag + OFFER to fix** by promoting wiring to
  user level (convert flow, or just the wiring half if the brain is already global-rooted).
- **Broken/unreachable pointer:** report it (do NOT treat as "no brain").
- **Refined leak rule (v1.4.0).** A **global / private** brain is never committed **or synced** into a
  **foreign** repo; "synced" = under `%OneDrive%`/`%OneDriveCommercial%` or any DFS/sync-share root, even
  if never committed. A **project-scoped brain in its OWN repo is exempt** (not a leak). Grep every
  carrier for this brain's bridge/rules in any foreign committed **or synced** file → count MUST be zero.
- **Stub-drift check.** As part of detection, run the command-discovery stub-drift check
  (`references/command-discovery.md`): compare recorded stubs/version vs the current SOT command list,
  propose stale owned-stub changes only when L3 is selected and supported, archive before prune,
  and include every external destination in the approved adapter plan. Declined L3 is not re-offered.

- **Topology first (does NOT change the migration — only the wiring).** Detect/ask whether the brain
  is a single-project `.synaptic/` *inside* one repo, or a **shared/global** `.synaptic/` sitting
  *beside* several repos and serving all of them (commonly a PRIVATE per-user "seat" brain). The schema
  migration (M/C/V) is identical either way; only **Harness wiring** and **cutover coordination** branch
  on it. Also **detect the existing harness wiring** (the host's chatmode/instructions/AGENTS files) so
  you know the current→desired state — this detection belongs in `/synaptic-init` and every
  `/synaptic-upgrade`, not just this one.
- **Safeguard is a HARD GATE.** Before touching anything: if the brain isn't git-tracked, `git init` it
  and commit a `pre-v1` tag; make a folder backup; **verify the backup is byte-complete** (file-count +
  size parity). If the brain is on OneDrive/a sync share, move the backup + work copy to a **local**
  path first (a sync client can upload half-written files and corrupt the rollback / leak confidential
  content). Back up the **existing harness wiring** too (chatmode/instructions/AGENTS files) — the
  upgrade rewrites them. No-clone case: use the complete selected release package or an authorised local copy
  (`references/package-install.md`). Its `tools/` and migration guides retain the same immutable
  source as the skill; do not fetch missing dependencies from another ref.
- **No silent deletions.** Every merge/split/removal goes in a DELETIONS LEDGER, shown and confirmed;
  knowledge deletion is human-only. Mostly this migration is *refactor + construction*, not deletion.
- **Content-conservation gate REPLACES the node-count gate.** "v1 count ≥ v0.3 count" cannot prove
  no-loss (dedupe lowers it, splits raise it). Instead: before Phase C, snapshot every node as
  `(path, title, body fingerprint)` (`references/fingerprint.md`); afterwards each must be **present, logged-merged
  (loser→winner), or logged-split**. Any node neither present nor logged = SILENT DROP = STOP. Keep the
  count only as a smoke check, defined identically on both sides.
- **Re-file, don't rewrite.** `description:` is EXTRACTIVE (condense the node's own first sentence —
  never synthesize); `tags:` from a closed vocabulary; **DEFER the C5 "Generalize" prose rewrite** to a
  later supervised consolidate (it can silently drop a load-bearing caveat). On wikilink conversion,
  resolve duplicate basenames first and verify each `[[target]]` resolves to the SAME physical file the
  old path did (link **identity**, not just "resolves to something").
- **Resumable.** Run Phase C cluster-by-cluster with a ledger (per cluster: C3/C4/C5/C11 +
  every-node-in-_index?). A large supervised pass will span sessions/compactions — "Phase C complete"
  means all clusters ticked, the precondition to Phase V.
- **Staging is deleted LAST, never at Phase V time.** Keep `_migration-staging/` through Phase V **and**
  a post-cutover soak; deleting it is the final action after stability — this OVERRIDES the C12 step's
  "delete as final step of Phase C". A mis-file found in Phase V/early-soak must still be recoverable.
- **Global/seat harness wiring — inspect, then plan through the selected adapter.**
  First SCAN for the existing wiring (VS Code Copilot `*.chatmode.md` + `*.instructions.md` with
  `applyTo:`, `.github/copilot-instructions.md`, `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/*`) to learn
  the current→desired delta. The default bridge TEXT hardcodes a CWD-relative `.synaptic/`, and
  `deploy.js` writes one `<project-root>/AGENTS.md` — neither fits a sibling brain. (Detection itself is
  handled: the v1 skill's Detect-on-Load resolves a bridge pointer + stays silent when bridged.)
  PREFER ONE USER-LEVEL pointer that applies across all repos (a Copilot USER-LEVEL/profile instructions
  file applies across all workspaces — globality comes from the user-level PLACEMENT, not from `applyTo`,
  whose glob only scopes which files within a workspace it attaches to). Keep work repos CLEAN: never
  write the bridge pointer OR the rules content into a committed repo file (it leaks brain-sourced
  material). Copilot reads `AGENTS.md` natively too; Gemini CLI (`GEMINI.md`) is the notable non-reader. Rewrite the detected v0.x bridge to v1 (BRAIN.md / INDEX /
  registries paths; `/synaptic-*` commands; drop the HEARTBEAT re-read). Point at the brain by its
  fixed path (absolute is fine for a per-user brain; `../.synaptic/` only if the workspace root is the
  brain's parent). **For a user-global brain also write the skill's ABSOLUTE path into the bridge block**
  (grep-recoverable on hosts that don't discover user-level skill dirs — `references/init.md` §a). Deploy
  conventions+guardrails as the always-on rules — **SYMLINK the `harness/` source ONLY on a POSIX local
  (non-synced) path where the host allows it; on Windows or any OneDrive/DFS-synced location symlinks are
  NOT allowed (they break on sync/copy) — emit the block / generate a pointer file** instead.
  A private/global brain must never fall back to per-repo wiring; if a safe user-level carrier
  cannot be established, report limited reach and supply only a leak-safe user-paste plan. Install
  only the selected package and adapter destinations — Detect-on-Load resolves the bridge pointer when a
  `BEGIN:SYNAPTIC` bridge is present (NO manual patch). Grep the wired file(s): a bare CWD-relative
  `.synaptic/BRAIN.md` must be ZERO.
- **Cutover = git fast-forward (primary), folder rename (non-git fallback).** The brain is a git repo;
  promote the upgrade branch's 3 phase commits by `git switch main && git merge --ff-only <upgrade-branch>`
  — files rewritten IN PLACE, no live-folder rename. On **Windows/OneDrive, PREFER FF**: a folder
  rename can hit a file lock, half-move, or a sync conflict-copy; FF touches file contents in place and
  avoids all three. `--ff-only` FAILS LOUDLY if `main` advanced — which means concurrent writers, so go
  to the shared-brain freeze path. The folder rename/swap is the fallback for **non-git brains only**.
  A **git worktree** is the safe way to build the v1 copy without a second full clone (Windows-friendly;
  avoids OneDrive double-syncing a full copy).
- **Cutover depends on private-vs-shared.** A PRIVATE per-user brain (the typical seat/departmental
  case — one writer, one machine) just FF-promotes once Phase V is green (~couple of hours). Only a
  GENUINELY SHARED brain (several concurrent writers) needs the FREEZE + delta-reconcile, since "work on
  a copy, switch when green" would otherwise silently discard interim edits: announce + ack a freeze
  (lock the repo if git), baseline at the last moment, port each interim delta through Phase C,
  re-verify; then the FF-promote (git) and the harness rewrite land **together per machine** (folder
  swap only for a non-git shared copy).
- **Rollback that actually works — matches the cutover path.** GIT brain: roll back via git — reset the
  branch to the `pre-v1` tag locally, or on a shared remote a FORWARD "revert to `pre-v1`" commit
  (never a force-push/reset). Do NOT `git checkout <backup-path>` (it does not swap the folder in).
  NON-GIT brain only: delete the v1 brain and **rename** `*-v0.3-backup` back.
- **Optional deep clean (on request only).** After the strict migration, a diagnose-then-treat sweep =
  `/synaptic-maintain` (`references/maintain.md`): pre-check → `/synaptic-audit` → consolidate /
  reconcile / `/synaptic-maintain synthesize` / `/synaptic-maintain weave` → post-check, approval-gated, with a
  before/after diff against the backup.
- **Mode: guided (DEFAULT) vs interactive vs autonomous.** Run **guided** by default =
  supervised-but-quiet: hide the internals, drive the migration, and ask the owner ONLY on genuine
  forks. The ONLY questions guided mode may ask: (1) topology intake (the brain-shape questions),
  (2) any knowledge deletion/merge/split (human-only), (3) private-vs-shared (it picks the cutover
  path), (4) cutover acknowledgement (go/no-go), (5) one batched approval, shown together: the exact
  rule text C1/C6 route into `harness/conventions.md` / `harness/guardrails.md`; each personal
  agent-behaviour item's placement (the user's own `AGENTS.md` outside the SYNAPTIC block, user-level
  instructions, or discard); and the SYNAPTIC-RULES deploy diff (asked even when C1/C6 routed
  nothing). Everything else (re-files, link conversion, MOC
  rebuilds, frontmatter fill) it just does and reports at the end. `interactive` (advanced, opt-in)
  surfaces every step; `autonomous` (no user available — see the "Autonomous mode" note below) makes
  the reasonable choice at each fork and logs it. **Guided vs interactive changes VERBOSITY / how much
  is surfaced — NOT the safety gates:** the content-conservation gate, the no-silent-deletion ledger,
  and the Phase V retrieval drill run IDENTICALLY in every mode. Guided is quieter, never less safe.
- **Owner orientation (always, alongside the technical report).** Produce a plain-language, owner-facing
  "how to use your new brain" section — what it now contains (cluster/node/registry/reference counts),
  the navigation rule (`BRAIN.md` → `INDEX.md` → cluster `_index.md` → node), how it stays current
  (`/synaptic-consolidate`, `/synaptic-audit`; approved rules use the selected carrier or read-only fallback), and a
  **soak/cleanup checklist** (keep the backup + `pre-v1` tag + `_migration-staging/` through the soak;
  delete staging LAST once stable).
- **Report (always).** Emphasize the **refactor before vs after** (counts: nodes/links/orphans/MOC
  coverage, what split/merged/re-typed, broken links fixed — diffed against the backup), plus the
  migration summary, the harness wiring matrix, the conservation result + deletions ledger, and the
  decision log.

> **Operating rules live in the harness, not in BRAIN.md (resolved).** Conventions + guardrails are the
> brain's SOURCE in `harness/`, and may be **deployed into the selected harness** (**copy, or a
> symlink ONLY on a POSIX local, non-synced path** — no symlinks on Windows/OneDrive) — read from the
> brain when approved exposure is unknown via SKILL.md's read-only fallback. No deployment is
> required merely to read approved rules. The v1 `templates/BRAIN.md` no longer ships a `## Top Guardrails` block (a boot-time read
> would duplicate the system prompt); BRAIN.md carries only the harness deploy-source pointer. Phase V
> greps `BRAIN.md` for `Top Guardrails` (must be empty).

---

## The supervised, non-destructive M → C → V flow

The migration is **one-time, supervised, and non-destructive**, run **on a copy**, with three phases:

- **M (mechanical):** deterministic file transforms / staging — no content judgment.
- **C (content rearrange):** a capable agent re-files and re-links into the v1 structure — each
  change proposed before it is written.
- **V (verify):** counts / links / MOC checks pass → **switch only when green; keep the old.**

This file details all three. Run **M** first (safe), then **C** (judgment), then **V**.

---

## Your data is safe — read this first

**You will not lose knowledge. Worst case, you keep your old brain exactly as it was.**

The migration is non-destructive, content-preserving, and fully reversible:

- **Non-destructive:** Phase M *stages* files (moves them to `_migration-staging/` inside the brain) — it never deletes content that Phase C still needs. Your original brain is git-versioned. Phase C runs and you verify the result *before* anything is removed from staging.
- **Content-preserving:** every node's content is carried through. The agent re-files and re-links nodes into the v1 structure — it does not rewrite your facts, decisions, or knowledge.
- **Reversible:** run the migration on a branch or a copy of the repo (**switch only when green; keep the old**). If you are not happy with the result, you merge nothing and your old brain is intact on the original branch.

### Practical runbook (typical case: Node + Python + an agent)

> Superseded by the v1.1 hardening addendum above and `docs/UPGRADE-v0.3-to-v1.AGENT.md` — the
> branch/merge form below is the in-repo variant only; the addendum's copy + verified-backup +
> folder-swap + conservation gate take precedence.

1. **Branch:** `git switch -c v1-upgrade` — work on a copy; the original branch is your fallback.
2. **Phase M (mechanical):** if `tools/migrate.js` exists, run `node tools/migrate.js .synaptic` (use `--dry-run` first to preview moves without writing anything) — deterministic file staging, safe and scriptable; otherwise do the manual equivalent (stage files to `_migration-staging/` per the M-step checklist below by hand).
3. **Phase C (agent rearrange):** tell your agent `/synaptic-upgrade` — the capable-agent phase: link conversion, MOC creation, consolidation formula applied retroactively, harness triage. The agent proposes each change; you confirm before it is written (interactive mode; guided mode asks only its listed questions).
4. **Verify:** if `tools/check.js` exists, run `node tools/check.js .synaptic` for graph health; otherwise do the manual equivalent (the Phase V checklist greps / inspection below). Then `/synaptic-audit` in the agent for staleness and coverage. Review the result in Obsidian or Foam before proceeding.
5. **Promote (fast-forward):** once satisfied, `git switch main && git merge --ff-only v1-upgrade` — files rewritten in place, no folder rename (Windows/OneDrive-safe). If `--ff-only` refuses, `main` advanced (concurrent writers) → reconcile via the shared-brain freeze path first. The old branch/`pre-v1` tag remains as a rollback point.

> If anything looks wrong after Phase C, do not merge — you have the original branch. Open an issue or re-run Phase C with more conservative settings.

---

Content-preserving migration from v0.3, v0.4, or v0.5 to v1.0 "two-plane wiki + harness".

**Read this file fully before making any changes.** Run Phase M first (mechanical, safe),
then Phase C (mandatory content rearrange; requires judgment), then verify with Phase V.

**Autonomous mode** (no user available — batch/rehearsal run): the no-user variant of the modes
defined in the hardening addendum above (guided is the DEFAULT when a user IS present). Make the
reasonable choice at every junction, never destroy ambiguous content (prefer staging/moving over
deleting), and record every non-obvious judgment in a migration decision log delivered with the
result. Mode changes verbosity/prompting only — the safety gates run identically.

**The question-5 file (every mode; the one definition).** Phase C writes everything question (5) will
ask into `_migration-staging/harness-pending.md` in the work copy: each rule bound for
`harness/conventions.md` / `harness/guardrails.md`, each personal agent-behaviour item, the
SYNAPTIC-RULES deploy, and the intake answers (including whether (3) was asked or guessed). Every item
carries a status line: `pending`, `approved → <destination>`, or `discarded`. Phase C never writes
`harness/conventions.md` / `harness/guardrails.md` and never deploys (other moves, such as legacy
`skills/` → `harness/skills/` as inert files, are unaffected).
- **Guided:** (5) is asked from this file; record each answer as its status, then write and deploy the
  approved items.
- **Autonomous:** nothing is written or deployed; items stay `pending`. Phase V reports the Layout
  entries `harness/conventions.md` / `harness/guardrails.md` and the Harness (source / deployed /
  wiring) checks as `pending owner approval`, not failed; there is no cutover. The report ends:
  *"Unfinished — harness approval pending in `<work copy>/_migration-staging/harness-pending.md`; run
  `/synaptic-upgrade` (guided) to finish."*
- **Resume:** a guided `/synaptic-upgrade` checks the work copy (the autonomous report's path, else the
  default `./synaptic-v1-work/.synaptic/`) for that file. Only if the brain has a `pre-v1` tag and the
  file is not found does it ask the owner for the work-copy path. If an item is still `pending`: skip
  Safeguard, M and C; reuse the recorded intake, asking (3) only if it was guessed; ask (5) from the
  file, write and deploy, re-run Phase V, then ask (4). With no `pending` item, proceed normally.
- The staged sources (PRINCIPLES, working-agreements) are deleted only after every item has an outcome.

---

## What Changed: Source-Version Mapping

| Old location / structure | v1 destination | Notes |
|---|---|---|
| `BRAIN.md` (v0.4/0.5 boot file) | `BRAIN.md` (updated to v1 layout) | Add Context Capsule, Capture Contract, deploy-source pointer, Brain Map. **No guardrails block** — operating rules go to `harness/` as source, exposed by the selected approved adapter or read-only approved-rules fallback. |
| `BOOTSTRAP.md` / `MANIFEST.md` / `HEARTBEAT.md` (v0.3) | → `BRAIN.md` Context Capsule (2–4 lines) | Remainder discarded after Phase C |
| `identity/ROLE.md` (v0.4) | → `BRAIN.md` Context Capsule | Not persona |
| `identity/CONTACTS.md` (v0.4) | → `knowledge/people-routing.md` (type: knowledge) | Project routing knowledge |
| `identity/PRINCIPLES.md` (v0.4) | Split: project constraints → knowledge node; team norms → `harness/conventions.md`; agent behavior → AGENTS.md/CLAUDE.md (user harness, not brain) | Ownership test: "would a teammate inheriting this brain need it?" |
| `inventory/` (v0.3) | `registries/` | Tabular SSOTs reinstated as first-class |
| `worklines/` (v0.3/0.4) | Active → `playgrounds/`; BAU → playbook node; stale → discard with consent | Never auto-delete |
| `skills/` inside `.synaptic/` (custom only) | `harness/skills/`, preserved as **inert** files (never installed; the feature is parked) | Non-destructive: nothing is lost, nothing executes |
| `knowledge/_tree.yaml` (v0.3) | Replaced by `knowledge/INDEX.md` (only real files) | Phantom entries dropped |
| `playbooks/` directory (v0.5) | Nodes moved to `knowledge/{cluster}/` (type: playbook) | Playbooks are typed co-located nodes, not a silo |
| `knowledge/working-agreements.md` (v0.5 pattern) | `harness/conventions.md` | Team conventions belong in harness |
| Old harness bridge files (≤10-line pointer files) | Replaced by AGENTS.md marker fragment | Idempotent BEGIN/END:SYNAPTIC |
| `cortex.config.yaml` (v0.4) | Budgets → `BRAIN.md` frontmatter | Delete after migration |
| Path-style links `[text](path/to/file.md)` | `[[wikilinks]]` | Phase C conversion |
| Per-cluster `_overview.md` (v0.3) | Splits into `{cluster}/_index.md` sub-MOC + atomic nodes | Phase C content rearrange |

---

## Phase M — Mechanical (Deterministic)

Phase M is pure file operations: no content judgment. Safe to run as a cheap agent or script
(or `tools/migrate` if available). **Phase M never destroys content Phase C still needs** —
move to `_migration-staging/` inside the brain; Phase C consumes it; it is deleted LAST, after the soak (C12).

Tick each item. Work in order.

### M1 — Stage or delete by source version

**From v0.3 source:**

- [ ] MOVE to `_migration-staging/`: `BOOTSTRAP.md`, `MANIFEST.md`, `identity/HEARTBEAT.md`, `knowledge/_tree.yaml`
- [ ] Leave `identity/ROLE.md`, `identity/PRINCIPLES.md`, `identity/CONTACTS.md` in place (Phase C consumes them)
- [ ] MOVE `worklines/` (whole directory, if present) to `_migration-staging/worklines/`
- [ ] MOVE `inventory/` to `_migration-staging/inventory/` (Phase C migrates it to `registries/`)
- [ ] Delete standard lifecycle skill dirs: `skills/init/`, `skills/plan/`, `skills/consolidate/`, `skills/ingest/`, `skills/discover/`, `skills/audit/`, `skills/upgrade/`, `skills/help/`. Preserve any custom skill dirs (Phase C will relocate them).
- [ ] Remove old v0.3 synaptic bridge files (≤10-line pointer files at harness paths): `.github/copilot-instructions`, `.cursor/rules/synaptic.mdc`, `.windsurf/rules/synaptic.md`, `.clinerules/synaptic.md`, `.aider/synaptic.md`, `.continue/synaptic.md`, `.agents/rules/synaptic.md`. Remove only the synaptic fragment; leave non-synaptic content untouched.
- [ ] Brain-root context-prompt files (v0.3 pattern — shared dept context next to BOOTSTRAP.md): leave in place; list them for C1b.

**From v0.4 source (in addition to applicable v0.3 items):**

- [ ] Delete `cortex.config.yaml` (superseded by BRAIN.md frontmatter)
- [ ] Leave `identity/` in place (Phase C)
- [ ] MOVE `worklines/` to `_migration-staging/worklines/`
- [ ] Delete standard lifecycle `skills/` dirs; preserve custom skills (Phase C relocates them)

**From v0.5 source:**

- [ ] MOVE `playbooks/` directory to `_migration-staging/playbooks/` (Phase C disperses nodes to clusters)
- [ ] MOVE `knowledge/working-agreements.md` (if present) to `_migration-staging/working-agreements.md` (Phase C routes to harness/conventions.md)
- [ ] Old harness bridge files (≤10 lines): remove.

### M2 — Directory creation

Create these if absent:

- [ ] `.synaptic/harness/`
- [ ] `.synaptic/harness/skills/` — only if M1 preserved custom skill dirs (N/A if none)
- [ ] `.synaptic/registries/`
- [ ] `.synaptic/references/`
- [ ] `.synaptic/references/raw/`
- [ ] `.synaptic/playgrounds/`
- [ ] `.synaptic/templates/`
- [ ] `.synaptic/_migration-staging/`

### M3 — AGENTS.md fragment (idempotent)

Write to the bridge carrier the topology intake chose: project root `AGENTS.md` for a project brain; the
**user-level** instructions for a global, seat or private brain over committed work repos (never a foreign
committed or synced repo — the leak rule in `references/init.md` §a). Search for `<!-- BEGIN:SYNAPTIC -->` first:
- Found → replace entire block.
- Not found → append.
- No carrier file → create it with just this block. For a non-project carrier, substitute the brain's
  **absolute** path (and the skill's absolute path) per `references/init.md` §a "Brain pointer".

<!-- canonical block — mirror any change in references/init.md §a -->
```
<!-- BEGIN:SYNAPTIC -->
## Synaptic Brain
This project has a Synaptic brain at `.synaptic/`. Before working: read `.synaptic/BRAIN.md`
and follow its capture contract (route durable knowledge, lessons, playbooks, and task
workspaces as specified; files are authoritative over any agent-native memory).
Operating rules use the selected carrier or the skill's read-only approved-rules fallback.
Commands (synaptic skill): /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover · routine: /synaptic-upgrade
Debug only: for "synaptic ping" ("synaptic status" alias in 1.7.x), reply only "SYNAPTIC-BOOT-OK <nonce>" from loaded context, with zero tools or file reads.
<!-- END:SYNAPTIC -->
```

`CLAUDE.md`: touch it only for the Claude Code boot adapter (`references/init.md` §a2): at most one
marker-wrapped `SYNAPTIC-BOOT` block, only with approval. Never anything else there (user persona territory).

### M4 — Skill install

Apply `references/package-install.md` and `references/init.md` §b to the selected host/scope only.
Stage and verify its complete source package, archive current preimages and show the bounded diff
before any live copy. Same-version contents still need comparison; never mirror both carriers
without selecting them explicitly. Keep the installed manifest and source receipt.

### M5 — Optional Cursor shim

Directory presence alone does not authorise a write. Only if the declared Cursor adapter names
this exact project target in the approved plan, write `.cursor/rules/synaptic.mdc`; otherwise
supply a leak-safe user-paste snippet without touching host configuration:

```
This project has a Synaptic brain. See AGENTS.md (BEGIN:SYNAPTIC block) for instructions.
Read `.synaptic/BRAIN.md` at session start. Commands: /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover (routine: /synaptic-upgrade)
```

### M6 — BRAIN.md frontmatter update

**v0.3 source:** BRAIN.md does not exist yet — Phase C creates it (step C1). Skip M6.

**v0.4/0.5 source:** Open `BRAIN.md`. Update or add:

```yaml
standard: synaptic-core
schema_version: 1.0      # BRAIN.md = the SCHEMA/FORMAT version (distinct from SKILL.md engine semver)
```

> **Two version numbers, one bundle (§5.4).** `BRAIN.md schema_version:` is the **schema/format**
> version of the brain; `SKILL.md version:` is the **engine semver** of the skill code (with a
> `supported_schema` range). A skill-code update = reinstall the skill, **no brain migration**; only
> a schema/format change runs `/synaptic-upgrade`. This migration is exactly such a schema change.

Remove `budgets:` block (budgets are now soft limits documented in the skill, not in BRAIN.md).
Set `updated:` to today.

**`capture_policy` presets (renamed in v1).** If `BRAIN.md` frontmatter carries a `capture_policy:`
value from a pre-v1 brain, map it to the v1 names: `curated → selective`, `logbook → capture-all`,
`balanced → balanced` (unchanged). These are the PROMOTION axis only — orthogonal to the passivity
dial; do not invent a second policy for breadcrumbs.

### M7 — Frontmatter scaffolding pass

For each `.md` file in `knowledge/` that lacks full D1 frontmatter:

- Add scaffold: `description: ""`, `type: knowledge`, `status: active`, `updated: ""`, `tags: []`.
- Leave values empty for Phase C to fill — do not guess content.

### M8 — Templates sync

Copy v1 templates into `.synaptic/templates/`:

- `node.md`, `registry.md`, `playbook.md`, `lesson.md` — from the skill package `templates/` directory.

Delete stale v0.3/0.4/0.5 template files that no longer exist in v1: `page.md`, `_page_template.md`, `_playbook_template.md`.

### M9 — Skeleton files

Create from the skill bundle's `templates/` (the single source of truth — there is no `seed/`) if absent:

- [ ] `references/_index.md`
- [ ] `registries/_index.md`
- [ ] `playgrounds/README.md`
- [ ] `knowledge/INDEX.md` (if truly absent — preserve if it exists)
- [ ] `journal/_current.md` (if absent)

---

## Phase C — Content Rearrange (MANDATORY — Capable Agent Required)

Phase C re-routes content from removed structures into v1 locations. This is a **breaking change**;
judgment is required. **Interactive mode: present each proposed change before writing; do not bulk-apply
silently.** Guided mode asks only its listed questions and reports the rest; autonomous mode makes the reasonable choice + logs it.

Phase C consumes `_migration-staging/`; it is **deleted LAST, after the soak** (C12), not at the end of Phase C.

### C1 — Identity / boot content re-routing

**From `BOOTSTRAP.md` / `MANIFEST.md` / `HEARTBEAT.md` (v0.3) or `identity/ROLE.md` (v0.4):**

- Extract a 2–4-line summary of what the brain covers + the owner's role. Write as the **Context Capsule** block in `BRAIN.md`.
- Extract the **Capture Contract** (consolidation formula) block into `BRAIN.md` using the v1 `templates/BRAIN.md` format.
- **Do NOT write a Top Guardrails block in BRAIN.md.** Operating rules found here are collected in the question-5 file like the PRINCIPLES items below. `harness/` is the source, written only after (5) is approved; expose it through the selected approved adapter or read-only approved-rules fallback. BRAIN.md carries only the 1-line deploy-source pointer.
- Do NOT copy persona, tone, language preferences, or agent behavior rules into BRAIN.md.

**From `identity/CONTACTS.md` (v0.4):**

- Create `knowledge/people-routing.md` — a knowledge node listing go-to contacts per topic area. `type: knowledge`. Register in `knowledge/INDEX.md` (create a cluster or add to a relevant one).

**From `identity/PRINCIPLES.md` (v0.4) — ownership test: "would a teammate inheriting this brain need it?":**

Collect every item below in the question-5 file (see "The question-5 file" above); write
`harness/conventions.md` / `harness/guardrails.md` and run the Deploy step only after (5) is approved.

- **Yes, team/project norm** (communication languages per channel, commit conventions, ticket etiquette, escalation rules) → `harness/conventions.md`. These travel with the brain.
- **Yes, hard project rule** (security rules, architecture constraints, deployment gates) → `harness/guardrails.md`. These will be deployed to the outer harness by the Deploy step — do NOT mirror them in `BRAIN.md → Top Guardrails` (that block no longer exists in v1).
- **No, personal agent behavior** (tone rules, chat-language with owner, output style) → offer to place in project `AGENTS.md` (outside the SYNAPTIC block) or the user's global harness. Do NOT place in the brain. If the user declines, discard with explicit consent.

### C1b — Brain-root context/bridge files (v0.3 pattern)

If Phase M listed context-prompt or bridge-like files at the brain root: extract durable project knowledge (systems, environments, people-routing, glossary facts) into typed knowledge nodes registered in INDEX.md; route persona/behavior content per C1; then MOVE original files to a `HARNESS_ORIGINALS/` folder at the project root for the user to re-home. They are harness material, not brain material.

### C2 — Worklines triage (source: `_migration-staging/worklines/`)

For each item in staged `worklines/_active.yaml` or `worklines/{slug}/`:

- **Still active** (specific in-flight work) → create `playgrounds/{task-id}/`; register in `journal/_current.md`. Interactive mode asks "Move to a playground or to your external task system?"; guided and autonomous modes default to a playground and report it (it is not one of guided mode's ONLY questions).
- **Perpetual / BAU** (always-on maintenance, no specific in-flight state) → distil the operating rhythm into a knowledge node or `type: playbook` node in its cluster. Not a stale item.
- **Stale** → extract any durable lessons first, then: "This workline appears stale — delete?" Delete only on explicit consent (autonomous: never delete — move it to `_migration-staging/stale-worklines/` and log it as pending the owner's decision).

### C3 — Path-links → `[[wikilinks]]`

Scan all files in `knowledge/` for Markdown path-style links `[text](../path/file.md)` or `[text](./file.md)`:

- Convert each to `[[target-kebab-name]]` (filename without extension).
- Update the target file's name to kebab-case if it is not already.
- Do not introduce new wikilinks to files that do not exist — resolve discrepancy first.

### C4 — Build hub INDEX + per-cluster sub-MOCs

**Hub `knowledge/INDEX.md`:**

- Rebuild from the physical files that exist. List every cluster directory with a 1-line description and a link to its `_index.md`.
- Do NOT register files from old `_tree.yaml` that do not physically exist. If gaps matter, add an HTML comment: `<!-- Known gaps: ... -->`.

**Per-cluster `_index.md`:**

- For each cluster directory, create or rebuild `_index.md` from the skill bundle's `templates/` pattern.
- Add one MOC line per node: `- [[node-name]] — <routing text>` (non-empty, ≤120 characters; written for routing, not copied from `description:` — `references/consolidate.md` Step 4).
- Migrate content from old `_overview.md` files: split into atomic kebab-case nodes (≤150 lines each); each gets full D1 frontmatter; listed in `_index.md`. After verifying, delete the empty source directory.

### C5 — Apply consolidation formula retroactively

For each node in `knowledge/`:

- **Re-atomize**: does this node cover more than one independent concept? If yes, split into linked sub-nodes.
- **Tag oversized → `type: reference`**: nodes >150 lines that are deliberately long canonical docs → add `type: reference` to frontmatter. Nodes >150 lines that are not canonical → split.
- **Dedupe**: search for nodes covering the same concept. Collapse to one SSOT; delete duplicates; add `[[wikilinks]]` from dependent nodes.
- **Tags**: fill `tags: [cluster-tag, topic-tags]` for every node that has empty tags.

### C6 — Route working-agreements / conventions

**From v0.5 `knowledge/working-agreements.md`** (staged in `_migration-staging/`):

- Route team/project norms → `harness/conventions.md` (merge or create from the skill bundle's `templates/harness/conventions.md`).
- Route hard rules → `harness/guardrails.md`. Both files are the **deployable source** — collect the routed text in the question-5 file; write them and run the Deploy step (`references/init.md` Harness Self-Wire §c via `/synaptic-init`) only after (5) is approved. Do NOT mirror rules in `BRAIN.md → Top Guardrails` (that block is dropped in v1).
- Persona/agent behavior content → offer to place in AGENTS.md (user harness). Never into the brain.
- Delete the staged file only after every item from it has an outcome in the question-5 file.

### C7 — Route playbooks (v0.5 source)

**From `_migration-staging/playbooks/`:**

- For each playbook node: identify which knowledge cluster it belongs to.
- MOVE it to `knowledge/{cluster}/{playbook-name}.md`; set `type: playbook`.
- Register in `knowledge/{cluster}/_index.md` under a `<!-- Playbooks: -->` comment if desired.
- Ensure `knowledge/INDEX.md` lists the cluster.
- After all nodes are moved, the `playbooks/` silo no longer exists.

### C8 — Inventory → registries (v0.3 source)

**From `_migration-staging/inventory/`** (projects.md, environments.md, glossary.md, etc.):

- Convert each inventory file to a `registries/{table}.md` (create from `templates/registry.md`; format content as a proper table).
- Register in `registries/_index.md`.
- Merge facts that already exist in a knowledge node rather than duplicating them.
- After migration confirmed, delete the staged `inventory/` directory.

### C9 — Relocate project skills (v0.3/0.4 source)

**Custom skill dirs preserved from M1:**

- MOVE each custom skill dir to `harness/skills/{skill-name}/` (create `harness/skills/` only now,
  and only if there is something to move). List them in a short `harness/skills/README.md` that says
  they are **inert**: preserved content, never installed by Synaptic (the project-skills feature is
  parked). Tell the user they can install any of them by hand if they still want it.

### C10 — Journal rewrite

Rewrite `journal/_current.md` to v1 three-section format:

- **Resume Anchor** — distilled from most recent journal content.
- **Watch List** — carry forward unresolved open questions.
- **Log** — dated one-liners; summarize older entries; keep the narrative thread.

Trim to ≤80 lines total. Register any in-flight playgrounds in the Active playgrounds list (then offer the v1.7 move into
`tasks/INDEX.md`, "v1.7 work items" above).

### C11 — Frontmatter fill

For all nodes with scaffolded (empty) frontmatter from M7:

- Fill `description:` from the node title and opening paragraph.
- Set `type:` to the most accurate type (`knowledge | pattern | playbook | decision | reference | lesson`).
- Set `updated:` to the file's last known date or today.
- Fill `tags:` with cluster-tag + 1–2 topic tags.

### C12 — Delete staging area

**Not at the end of Phase C.** Keep `_migration-staging/` through the soak (owner-orientation checklist)
and delete it LAST, once the owner confirms the new brain is stable.

---

## Phase V — Verification Checklist

Close the knowledge migration only when its applicable items are checked. Mark optional or
unsupported host items not applicable with a reason; they never block successful L1 setup.
Run `node tools/check.js` if available;
otherwise use manual greps / inspection.

> **`check.js` green is NECESSARY but NOT SUFFICIENT.** A brain can pass every structural check (0
> errors) and still be unusable for retrieval (evidence: 0 errors yet dozens of practical orphans and
> almost no edges — structural-green ≠ retrieval-green). Phase V is DONE only when the structural
> checklist below passes AND the **mandatory retrieval drill** at the end of this section passes. Tick
> the per-phase gate in `MIGRATION_DONE.md` (kept at the brain root / `_migration-staging/`, never in
> `knowledge/`) — a phase is DONE only when every box under it is checked.

**Layout (v1):**
- [ ] `BRAIN.md`, `knowledge/INDEX.md`, `registries/_index.md`, `references/_index.md`, `journal/_current.md`, `harness/conventions.md`, `harness/guardrails.md`, `playgrounds/README.md`, `templates/node.md`, `templates/registry.md`, `templates/playbook.md`, `templates/lesson.md`

**BRAIN.md:**
- [ ] ≤110 lines; `schema_version: 1.0` in frontmatter (matches `templates/BRAIN.md` + the SKILL.md compat-check `supported_schema`)
- [ ] No `{{placeholders}}`
- [ ] Context Capsule present (2–4 lines; no persona/tone content)
- [ ] Capture Contract block present (6-step compressed)
- [ ] Deploy-source pointer present (1 line pointing to `harness/`; NO Top Guardrails block)
- [ ] Brain Map table present and consistent with actual layout

**Knowledge:**
- [ ] `knowledge/INDEX.md` lists every cluster that physically exists; no phantom entries
- [ ] Every cluster has a `_index.md` sub-MOC listing its nodes
- [ ] No node exceeds ~150 lines without `type: reference`
- [ ] All `[[wikilinks]]` resolve to real files
- [ ] All frontmatter D1 fields filled (`description`, `type`, `status`, `updated`, `tags`) — no empty `tags: []`
- [ ] All filenames are kebab-case

**Harness (source):**
- [ ] `harness/conventions.md` exists with team norms (no persona content) — header says "(source — deployed)"
- [ ] `harness/guardrails.md` exists with hard rules — header says "(source — deployed)"
- [ ] Custom project skills preserved, inert, in `harness/skills/` (if any existed)

**Harness (deployed — outer harness):**
- [ ] Approved rules are exposed through the selected profile or read in place via the approved-rules fallback; a RULES block is optional, never added merely to complete this checklist
- [ ] Nothing from `harness/skills/` was installed into host skill folders (nothing is installed from the brain's contents; the skill bundle and hook commands come from the release)

**Registries:**
- [ ] `registries/_index.md` lists every registry file; all files exist
- [ ] Old `inventory/` deleted (v0.3)

**References:**
- [ ] `references/_index.md` has an entry for every file in `references/raw/`
- [ ] No phantom entries in `references/_index.md`

**Removals (by source version):**
- [ ] v0.3: No `BOOTSTRAP.md`, `MANIFEST.md`, `HEARTBEAT.md`, `identity/`, `worklines/`, `skills/` inside brain, `_tree.yaml`, `cortex.config.yaml`
- [ ] v0.4: No `identity/`, `worklines/`, `skills/` inside brain, `cortex.config.yaml`
- [ ] v0.5: No `playbooks/` silo; no `knowledge/working-agreements.md`
- [ ] All versions: no `_migration-staging/` **after the soak** (it is kept through the soak and deleted
      LAST; while it still exists this box stays open, it is not a failure)

**Harness wiring:**
- [ ] The selected effective, leak-safe carrier has one `BEGIN:SYNAPTIC` bridge (L1); do not require AGENTS.md for an existing alternative profile
- [ ] Any retirement of an owned old bridge is archived and included in the approved adapter plan; absent optional cleanup does not block L1
- [ ] If L2 was selected and supported, its complete skill is in the selected verified location; unknown adapters require no guessed skill directory

**Journal:**
- [ ] `journal/_current.md` ≤80 lines, three-section format

**Retrieval drill (MANDATORY — `check.js` green is necessary but NOT sufficient):**

Prove the brain can actually be *retrieved from* by walking `BRAIN → INDEX → cluster _index → node`.
Question-selection recipe (deterministic — pick the same way every run):

- [ ] 3 fact-lookup questions from the **3 most-linked nodes** (highest edge degree) answered by MOC
      navigation only, recording the hop path.
- [ ] 2 lookup questions from **2 registry entries** answered by MOC navigation only.
- [ ] 1 **cross-cluster synthesis** question attempted (answer needs two nodes in different top-level
      clusters).
- [ ] **Pass bar:** all 5 fact-lookups answered via MOC navigation with **0 grep-fallbacks**. The
      synthesis question MAY miss — a miss is a `/synaptic-maintain weave` content gap (per the v1.0 benchmark
      caveat), not a navigation failure. A fact-lookup that needs grep is a navigation failure — fix
      the MOC/links and re-run.

**Phase → commit mapping (one commit per phase — mirror of the AGENT runbook):**

The migration lands as **≥3 distinct, independently-revertible commits** on the upgrade branch, each
passing the structural check (`check.js`, or the manual Phase V greps where Node is absent; record
which ran) before the next begins — never one blended mega-commit. "check.js" below means either:

- [ ] `migrate: Phase M mechanical file moves` — deterministic moves + staging only (check.js **may
      still ERROR** here — expected).
- [ ] `refactor: Phase C content rearrange` — links / MOC / frontmatter / consolidation (check.js
      **must reach 0 errors**).
- [ ] `chore: cleanup + cutover` — staging prune after the soak, harness rewrite, backups pruned (check.js
      re-verifies; retrieval drill passes before cutover). The upgrade branch's 3 phase commits then
      promote to `main` by a single `git merge --ff-only` (see the cutover section / AGENT runbook).

Migration complete when all items are checked. **Switch only when green; keep the old branch as a
rollback point.**

---

## Going forward — versioning after v1 (§5.4 / §8)

This one-time v0.3-beta → v1-beta migration is the last *whole-brain* upgrade you should need. From
here, versioning is **decoupled**, so most updates need **no** migration:

- **Skill-code update** (bug fix, new procedure, better wording) → **reinstall the skill, no brain
  migration.** The brain's `BRAIN.md version:` is unchanged.
- **Schema/format change** (a new structural rule in the templates) → compat-check **warns**, and you
  run a small `/synaptic-upgrade` for that specific change. Only these touch the brain.
- **Compat-check is warn-not-gate.** At skill load it compares `SKILL.md` `supported_schema` against
  `BRAIN.md version:`. Missing version metadata → **"assume compatible" + a one-line info notice**,
  never per-node, and **never a precondition for reading the brain** — a skill-less agent still boots
  from `BRAIN.md` unchecked (C1 untouched).
- **Update-awareness without a registry:** **GitHub Releases + repo Watch** (zero infra). An optional
  Cortex "check-latest" can hit the GitHub Releases API — opt-in, never required at CORE.

> The authoritative end-to-end migration runbook remains **`docs/UPGRADE-v0.3-to-v1.md`**.
