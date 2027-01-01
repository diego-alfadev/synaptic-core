<!-- summary: Run the six-step capture contract on session output — route journal + playground artifacts into the structured wiki (a rewrite pass, not an append pass). -->

# /synaptic-consolidate — Knowledge Consolidation Reference

Route working memory from `journal/_current.md` **and scan open playground artifacts** into the
structured knowledge store. Run when: user invokes `/synaptic-consolidate`, journal is approaching
80 lines, a playground task is complete, or end of a productive session. This procedure is also
invoked by `/synaptic-maintain` (see `references/maintain.md`) — it is the one place the
consolidation/wrap-up algorithm lives; other procedures call it, they do not re-implement it.

> **The brain must be DIFFERENT after each ingest, not just bigger.** Consolidation is a
> *rewrite* pass, not an append pass. A successful run updates the pages a source touches,
> reconciles contradictions, and leaves scratch unpromoted — it does not merely add nodes at the end. If
> the only effect of a consolidation run is "the wiki got longer," the run did it wrong.

**Autonomy.** Every edit to an existing node (a rewrite, a supersession, a `contradicts` link) follows
the Autonomy Tiers table in your deployed rules (source: `harness/guardrails.md`; with no tier table there,
the skill default in `references/contract.md` §5 — read it there if no
deployed copy exists); the steps below name the action, and that table sets its tier.

> **Parts.** If `BRAIN.md` has `parts:`, skip every step that only serves a part it leaves out
> (`references/contract.md` §8). With `journal` off the source is this session, and only what the
> owner asked to keep or accepts when offered; there is no Journal Trim. With `tasks` off there are no
> task, proposal or playground rows: say what has no home.

**Six-step formula** (the capture contract — same algorithm compressed in `BRAIN.md`):

> **Capture policy.** Read `capture_policy:` from `BRAIN.md` frontmatter (`selective` | `balanced` | `capture-all`; default `balanced`, or a custom 1-line rule). It is the **PROMOTION axis** — how aggressively things reach the wiki — and is **orthogonal to the passivity dial** (when capture triggers). It tunes the *threshold* of Step 2 (promotion) and Step 6 (quality gate) — not the steps themselves:
> - `selective` → promote crown-jewels only (reusable decision/lesson, or pattern seen 3+ times); strict gate, small wiki.
> - `balanced` → promote at 2+ instances or clearly-reusable knowledge; standard gate.
> - `capture-all` → promote durable-ish notes on first sight; lenient gate; prune later via `/synaptic-maintain weave`.
>
> Capture policy does **NOT** govern journal breadcrumbs — the per-turn `Stop` breadcrumb is a
> fixed-cost, best-effort safety net that always applies, regardless of this dial.

---

## Step 1 — Classify (scan the journal AND playground artifacts)

Read **every source below that exists**, not only the journal:

1. `journal/_current.md` — session breadcrumbs (and, in an older brain without `tasks/INDEX.md`,
   the **Active playgrounds** section), plus the work-item indexes when they exist: `tasks/INDEX.md`
   and `proposals/INDEX.md` (`references/contract.md` §6). A row whose `home` is another tool's file
   (for example `odd/tasks/<feature>.md`) is read in place, never copied, and read tolerantly: find its
   learnings, tasks and log by heading, assume neither checkboxes nor any section after the log.
2. **The artifacts inside each open `playgrounds/{task}/` directory** — its `tasks.md` first (Key
   Learnings, then Specs and Log), then drafts, analyses, notes and intermediate outputs.
   `scratch/` is skipped except for files that `tasks.md` or an artifact references. Consolidation
   distils **durable conclusions** from these and **leaves the scratch unpromoted**; it does not promote raw working material wholesale. (See *Playground
   Artifact Scan* below for the discipline that keeps unfinished/outdated artifacts out — the
   "email" lesson: distil the conclusion, discard the draft.)

3. **The attached session memory, only if `BRAIN.md` has a `**Session memory:` rule and its tools are in this session**
   (`references/capture-hooks.md`, *Session memory beside the journal*). Use it read-only: never edit, mark
   or delete a note here. Read its recent context for the current project, then search for what the Resume
   Anchor, the Watch List, the open tasks and the touched files name, starting at the last
   `consolidated:` line that says this tool was read. Open in full the notes that look durable and have no
   node yet, and classify them like any other item. This finds most of what is new, not all: say so in
   the report instead of claiming completeness.
   - Take only this brain's work; leave out what cannot be attributed to it. A personal or confidential
     note enters a shared or public brain only with the owner's word.
   - The node states the fact and its reason. Others cannot open the tool, so a note number is never the
     only `source:`; use the session date, a file or a commit.
   - Afterwards leave one line in the journal Log, `consolidated: <date> ({tool} read)`. The line may come
     from another computer with its own store: if notes here look unread, look further back.
   - Tools missing or failing → skip this source, say so, and write the line without `({tool} read)`, so the
     next run still looks at those notes.

For every item, assign one of the following destinations:

| Class | Examples | Destination |
|---|---|---|
| Durable knowledge | Architecture decisions, how a system works, patterns | `knowledge/{cluster}/` node |
| Tabular record | Infra resources, repo inventory, glossary term, environment | `registries/{table}.md` |
| Lesson | "X caused Y", failure post-mortem, changed understanding | `knowledge/lessons/` node |
| Decision | Ratified choice + rationale | `knowledge/{cluster}/` node (`type: decision`) |
| Task | Work to do or in flight | a `tasks/INDEX.md` row (`inline`); a playground with `tasks.md` only when it is not resumable from the request plus its current state (`references/contract.md` §6) |
| Candidate | A "we should…" nobody has committed to | a `proposals/INDEX.md` row, `from:` the journal date (AUTO in the default tiers; a brain whose tier table does not name it: propose. Promotion: `references/contract.md` §6) |
| Large verbatim artifact | DDL, spec, exported sheet | `references/raw/` + existence entry + distilled node |
| Temporal/journal noise | Debug output, session status, one-off lookups | Discard |
| Playground scratch | Drafts, dead-ends, intermediate outputs, superseded analysis | Distil any durable conclusion; the rest stays with the playground and is archived at close, never promoted |

**Uncertainty test:** "Would a cold agent reading this six months from now benefit from it?" If no, discard.

---

## Step 2 — Atomicity & Promotion Test

For each item classified as durable:

1. **One concept per node.** If an item spans two independent concepts, split it into two nodes with cross-links.
2. **Promotion gate:** create or update a knowledge node *only when* the item:
   - recurs — has appeared 2+ times → promote as a `type: pattern` or `type: knowledge` node, or
   - is a reusable decision or lesson worth carrying forward cold.
   - **Capture-policy threshold:** `selective` raises the bar (crown-jewels / 3+ instances); `capture-all` lowers it (promote durable-ish notes on first sight); `balanced` is the default above.
3. Incident-specifics that do not pass the promotion gate → stay in the playground or journal; do not create a permanent node.

---

## Step 3 — Generalize

Before writing:

- Strip the anecdote; keep the reusable principle.
- Name the file after the *concept*, not the ticket (e.g. `retry-policy.md`, not `FEAT-123-fix.md`).
- The `description:` frontmatter field should read as a self-contained 1-line summary a cold agent can understand without opening the file (the MOC line carries its own routing text; see Step 4).

---

## Step 4 — Place & Link (rewrite-bias: update what the source touches)

> **Rewrite-bias (binding).** Prefer **updating an existing page** over appending a new one.
> A source rarely introduces an entirely new concept; more often it changes, sharpens, or
> contradicts something already written. Find the pages the source touches and **rewrite them**
> so the brain reflects the new understanding — append only when the concept is genuinely new.
> "Bigger" is not the goal; "current and correct" is.

1. **Place** the node in the correct cluster under `knowledge/{cluster}/`.
2. **Frontmatter (D1):** fill `description`, `type`, `status: active`, `updated: {today}`, `tags: [cluster-tag, topic-tags]`. No placeholders.
3. **`[[wikilinks]]`:** add wikilinks to related nodes at first mention. One link per target page per source page is sufficient.
3a. **Lifecycle (OPTIONAL):** set `lifecycle:` **only** if the node is a live project (`lifecycle: project`) or clearly someday reference material (`lifecycle: resource`); otherwise **leave it absent** (absent → treated as `area`). Enum: `project | area | resource | dormant`. It is **orthogonal to `status`** — see `references/contract.md` §2. A `project` node SHOULD link OUT to a durable `area`/`resource` node so its knowledge survives when it later cools to `dormant`.
4. **Register** the node in `knowledge/{cluster}/_index.md` with one MOC line: `- [[node-name]] — <routing text>`. **Routing text** is written for the next agent deciding whether to open the node: what it answers or when to reach for it. It is **non-empty, ≤120 characters**, and independent of `description:` (it may say the same thing, but it is not a copy and is not kept in sync with it). `/synaptic-audit` Step 4 checks both limits. If the cluster does not exist, create the `_index.md` from `templates/node.md` pattern and add the cluster to `knowledge/INDEX.md`. When a change makes what an index says about the cluster untrue (a count, something that ended), correct both the cluster `_index.md` and its line in `knowledge/INDEX.md`: `tools/check.js` cannot see it.
5. **Tabular data** → update or create the relevant `registries/{table}.md`; register in `registries/_index.md`.
6. **Large verbatim artifact** → copy to `references/raw/`; add one-line entry to `references/_index.md`; create a distilled knowledge node with `type: reference` that links to the artifact entry. **Record its `source`** on the distilled node, plus a `content_hash` when the brain is outside git (see below), so future runs can detect that the raw artifact changed.
7. **Written from work** → a node or lesson distilled from a work document records where it came from in
   `source:`, with a qualified locator a cold reader can follow: the brain task and its log line
   (`source: "T7/L4"`, `T7` in `tasks/INDEX.md`, `L4` in its `tasks.md`); for a document another tool owns,
   its path and line, plus the commit when it is in git (`source: "odd/tasks/search-filters.md:42@3f2a9c1"`).
   The task row still resolves after close, because closing moves the document, never deletes it.

**Frontmatter rules** (required fields, the `status` / `lifecycle` enums and how they interact, typed
edges, `untriaged` read semantics): `references/contract.md` — the one home. On a node you write here:
`status: active`, `updated:` today, `lifecycle:` only when step 3a applies.

**Source provenance + drift (an inline captured fact, NOT a materialized index):**

When you distil a raw artifact into a `type: reference` node, record its source in the node's
authored frontmatter. **Brain in git:** that is all — git history is the drift signal. **Brain outside
git:** also record the whole-file fingerprint at capture time:

```yaml
source: "references/raw/{filename.ext}"
content_hash: "sha256-lf:{12-hex}"   # brains OUTSIDE git only; TBD if no shell
```

- An **authored fact written once at capture time** — never a generated index or a must-sync cache;
  nothing recomputes it automatically. It lets a later pass notice "the raw file changed since the
  node was distilled → re-distil."
- **Which form applies, and the exact commands:** `references/fingerprint.md` (the only place a hash
  or drift command is defined). Never compute a hash yourself; no shell → `TBD`, keep the source path.

---

## Step 5 — Dedupe / SSOT + Contradiction Reconciliation

Before creating any new node:

1. **Search first** — check `knowledge/INDEX.md` and the relevant cluster `_index.md` for an existing node covering the same concept.
2. **Update, don't duplicate** — if a matching node exists, append or update it; bump `updated:`.
3. One source of truth per fact: if the same fact appears in multiple places, collapse it to one node and add `[[wikilinks]]` from the others.

### Step 5a — Contradiction Reconciliation (explicit)

Dedupe (above) finds the *same* fact in two places. This sub-step handles the harder case: the new
source **conflicts with** what an existing node says. Do not silently append both — reconcile.

For each item being consolidated, ask: **does this contradict an existing node?**

1. **Detect the conflict.** Compare the new claim against existing nodes (search INDEX + cluster
   `_index.md` by concept). A conflict = the same subject, incompatible claims.
2. **Decide which is current.** Use recency, provenance (`source:`), and explicit decisions stated
   in the session. The bi-temporal markers help: *learned-when* (when we found this out) vs
   *true-when* (the period the fact describes).
3. **If the new source supersedes the old:**
   - **Rewrite the old page** to the current understanding — do not just bolt the new claim on.
   - **Note what changed and why** in the page (a one-line `> Changed {date}: … because …`), so the
     reasoning survives, not just the new value.
   - Where the relationship is structural, record the typed edge `supersedes` on the new/current
     node (inverse `superseded_by` is grep-computed — author one direction only).
   - **Instead of rewriting it**, if a **whole node** is replaced by a new one, leave its body
     unchanged, set `status: archived`, record `supersedes` on the successor (above), and suffix its MOC
     line ` (archived — superseded by [[successor]])` (`references/contract.md` §2).
4. **If both remain valid / the conflict is genuine and unresolved:**
   - Keep both, link them with the `contradicts` typed edge, and **document the tension in the
     node's `## bias-check` section** (the other side / contradicting evidence). This is epistemic
     honesty on the page, not agent hedging.
5. **If unsure which is correct:** do **not** guess. Flag it for the user / leave it for
   `/synaptic-maintain weave` or `/synaptic-maintain` to surface as a proposal. Reconciliation that needs a
   human judgment is proposed, never auto-applied.

> **CORE-safety:** every rewrite here is **diff-traced in the consolidation log**, recoverable via
> git, and uses **archive-before-delete** for anything removed. This is supervised rewriting over
> plain files — never an unguarded auto-rewriter.

> **Deletion ledger (standing rule — not migration-only).** Any operation that **deletes, moves, or
> archives** a node (a dedupe merge, a split, a closed playground, a re-file) records a one-line ledger
> entry: *what, why, loser→winner or destination, recoverable-via-git*. This is the same discipline the
> upgrade runbook (`references/upgrade-to-v1.md`) uses — it applies to every `/synaptic-consolidate`
> run, not just migrations. Justify every delete/move/archive; **git is the archive.**

---

## Step 6 — Quality Gate

Before marking consolidation complete, every new or updated node must pass:

- [ ] Frontmatter: `description`, `type`, `status`, `updated`, `tags` all filled; no `{{placeholders}}`.
- [ ] Soft budget: ≤ ~150 lines. Over budget → split into linked sub-nodes **or** tag `type: reference` (deliberately long canonical doc). Hard limit does not exist; `check` warns, never errors.
- [ ] MOC-reachable: the node is listed in its cluster `_index.md` and the cluster is listed in `knowledge/INDEX.md`.
- [ ] `[[wikilinks]]` resolve to real files; no broken links introduced.
- [ ] Professional & verifiable only: no opinions, rumors, blame, PII, credentials, or application data.
- [ ] `updated:` stamped with today's date.
- [ ] **Capture-policy strictness:** `selective` prunes hard (split/merge aggressively, keep the wiki small); `capture-all` keeps more and defers pruning to `/synaptic-maintain weave`; `balanced` applies the budgets as written.

If any check fails, fix before proceeding. Do not skip this gate.

---

## Playground Artifact Scan & Closing Flow

Consolidation **scans the artifacts inside playgrounds**, not just the journal's index of them.
The discipline: **distil the durable conclusion; archive the record, never promote the scratch.** A playground accumulates
drafts, dead-ends, intermediate analysis, and superseded versions — most of it is working
material that should never reach the wiki. The **promotion test (Step 2) and quality gate (Step 6)
are the filter** that keeps unfinished or outdated artifacts out.

> **The "email" lesson.** A playground holding five drafts of an email should contribute, at most,
> *one* durable node — the reusable conclusion or pattern (e.g. "how we frame a management update"),
> not the five drafts. Distil the conclusion; discard the drafts. Same for half-finished analyses,
> abandoned experiments, and outputs already superseded later in the same task.

For each open playground (a `tasks/INDEX.md` row whose `home` is a playground; in an older brain, each
entry of the journal's **Active playgrounds** list):

1. Read the playground directory (`playgrounds/{task-id}/`) — `tasks.md` first (its **Key Learnings**
   are the first candidates), then **all its artifacts**, not only a summary. Skip `scratch/` except
   files that `tasks.md` or an artifact references.
2. Classify its contents (Steps 1–6 above). Apply the promotion test and quality gate strictly:
   unfinished, outdated, or superseded artifacts do **not** pass — distil any durable conclusion and
   discard the rest.
3. Move durable findings → knowledge cluster nodes; procedures → `type: playbook` nodes in their cluster; lessons → `knowledge/lessons/`; verbatim artifacts worth preserving → `references/raw/` (with `source`, and `content_hash` outside git, per Step 4).
4. **Close = move, never delete.** The work record is append-only and archived, never deleted
   (`references/contract.md` §6). Confirm with the user first: "Playground `{task-id}` consolidated —
   close it to `playgrounds/archive/<year>/{task-id}/`?" On a yes:
   - **Precondition: no curation request pending.** Moving a folder while a model-curation request is
     pending marks that request `PROTECTED_SCOPE_CHANGED`. Check first (where the adapter is installed:
     `node tools/codex-curation.js status`, `docs/integrations/codex-curation.md`); if one is pending, let
     it finish or, on the owner's explicit decision, archive the request first, then close.
   - Append to its `tasks.md` Log a dated close line and an **asset manifest**: one line per file under
     `scratch/` (name, size), marked *local-only*. Assets exist only on the machine that produced them;
     the manifest tells a reader elsewhere that they existed. A legacy playground with no `tasks.md`
     gets the close line and manifest in a new `CLOSED.md` in its folder; it is not converted.
   - **In a git brain, check the ignore rule before the move.** `playgrounds/.gitignore` must contain
     `archive/*/*/scratch/` as well as `*/scratch/`. A brain created before this rule may have only the
     first line, or no file at all: create or complete it before moving, or the next commit records
     every scratch asset. Confirm with `git check-ignore -v playgrounds/archive/<year>/<id>/scratch/<file>`
     after the move.
   - Move the **whole folder** to `playgrounds/archive/<year>/<id>/` (`<year>` = the close year). Nothing
     is deleted: artifacts stay tracked, `scratch/` stays git-ignored at that depth, so assets remain on
     the local disk next to their document and are never committed. Keep local-only assets under `scratch/`: an asset
     elsewhere in the folder is tracked like any artifact.
   - Work whose home is outside `playgrounds/` (in a repository, or a file another harness owns) is
     **not** moved: its record stays with its owner.
5. Close its row in `tasks/INDEX.md`: `[x]` with the proof (the nodes written, the deliverable) or `[-]`
   with a reason, today's `updated`, and `home` rewritten to the archived path
   (`playgrounds/archive/<year>/<id>/tasks.md`; for a legacy folder home, `playgrounds/archive/<year>/<id>/`),
   so the closed row still resolves. Same row, same `T<n>`.
   In an older brain, remove the entry from `journal/_current.md`.
6. **Asset cleanup (optional, only when the owner asks)** frees disk, never record: `git clean -X` scoped to one
   archive year (`git clean -X -n -- playgrounds/archive/<year>/` to preview, then
   `git clean -X -f -- playgrounds/archive/<year>/`) removes ignored files only; tracked documents and
   artifacts stay. It changes the archive listing, so it too runs with no curation request pending.
   The manifest keeps the fact that the assets existed. Archived records are protected by convention
   and git history, not by a check: the curation snapshot may not see an edit inside the archive.

### External-owner mode (`references/contract.md` §6)

When `BRAIN.md` records `Task files: owned by <harness> at <path>`, that harness's file is the work
document: no brain-side `tasks.md` is created, and a playground for that work holds analysis only. If
such files appear and `BRAIN.md` records no owner, ask the owner once and write the line; do not decide
per session. Worked example, end to end:

1. `BRAIN.md` has `**Task files:** owned by ODD at odd/tasks/*.md`. The owner starts "search filters";
   ODD writes `odd/tasks/search-filters.md` before the first change (the pre-work rule).
2. The brain gets one row, nothing else: `| T12 | [ ] | Search filters | odd/tasks/search-filters.md | — |  | 2026-11-01 |`.
   `tools/check.js` lists that home as *unverified* (outside the brain), never as an error.
3. A comparison of query builders needs room: `playgrounds/t12-search-analysis/` holds the analysis
   only; the row's `home` stays the ODD file.
4. Situation reads the ODD file in place. It has `## Tasks` without checkboxes and ends at
   `## Progress`, so progress is "not stated".
5. Consolidate reads the file by heading, distils the decision into a node with
   `source: "odd/tasks/search-filters.md:40@<commit of that file>"`, closes the analysis playground to
   `playgrounds/archive/2026/t12-search-analysis/`, and closes the row with the proof. The ODD file is
   not moved, copied or edited: its record stays with its owner.

### Proposals and tasks

Consolidate keeps the work-item indexes honest (formats: `references/contract.md` §6):

- Close an `inline` task row only with observed proof (`[x]` + where the result is) or a reason
  (`[-]`). A checkbox grants no approval for anything the task describes.
- A task row whose `home` no longer resolves is reported, not deleted (audit Step 9 (d) flags it).
- Never copy another tool's task file into the brain; link it from a row.
- Record the proof or the reason in the row's `note` column.
- Add a proposal row for a candidate (AUTO in the default tiers; in a brain whose own tier table does not
  name it, propose the row instead, `references/contract.md` §5). Never promote or drop one by yourself: list *candidates to
  promote* for the owner's approval, then, on a yes, follow *Promotion* in `references/contract.md` §6.

---

## Journal Trim

> **Retention → structure transform (v1.4.0).** Trimming is where the **structured session-summaries**
> (Goal/Discoveries/Accomplished/Next-Steps/Files — see `references/capture-hooks.md`, "Journal breadcrumb contract") are
> **distilled into durable wiki knowledge** and the **consumed/stale breadcrumbs are pruned**. A
> breadcrumb that has been promoted into a `knowledge/**` node is **removed** from the journal (it now
> lives durably — leaving both is the "don't journal what's in the wiki" anti-pattern); a breadcrumb
> that has gone stale (superseded, no longer a candidate) is **expired**. The journal is **bounded
> working-memory**, not an append-forever log: what survives the trim is only the live handoff.

After routing all items:

1. Rewrite `journal/_current.md` keeping only its title, a session-memory line under it if there is one,
   and three sections:
   - **Resume Anchor** — where work stopped (with its date and time, if it has them), next step, and the one-line pointer to `tasks/INDEX.md`
     (an older brain without the index keeps its updated active-playground list here).
   - **Watch List** — open questions and risks; carry forward unresolved items.
   - **Log** — dated one-liners: decisions, consolidation events (keep narrative thread; discard detail).
2. **Prune consumed + stale breadcrumbs:** drop every breadcrumb already promoted into the wiki
   (dedup against `knowledge/**`) and every stale/superseded breadcrumb — do **not** carry a durable
   fact in both the journal and a node.
3. Hard budget: **≤ 80 lines total**. If still over, trim the Log (oldest entries first).
4. No archive directory — history lives in git and in consolidated knowledge nodes.
5. **Activity-log rollup (v1.5.0 — this is the step `/synaptic-audit` routes to; the hook never prunes,
   and audit never writes).** The layer-(a0) activity marker (`references/capture-hooks.md`) only ever blind-appends to
   `journal/_activity/<host-token>-<date>.log` (one `boot` or `stop` per line; pre-1.6 files are `<host>-<date>.log` with `<ts> <event>` lines — count the last field), so trimming it is **this** step's job:
   - **Leave the A.2 liveness files alone** (`.live/`, `.ended/`, `.owner`, `_degraded`): the pending
     script prunes its markers itself, and only the rescue deletes `_degraded`. The rollup is for day-files.
   - **Retention contract (binding):** **never prune inside the audit window.** Keep **raw** per-day logs
     covering at least Step 9b's window (default: the last ~30 days). Only beyond it may a day-file be
     collapsed to a single line `<date> boot=N stop=M`, and the **per-day `boot` count must survive the
     rollup as a summable integer** — `boot` is Step 9b's capture-yield *denominator*, so a rollup that
     discards it would silently destroy the signal and mask a real capture-dead condition as
     `not-used (benign)`.
   - Drop rolled-up day-files older than ~90 days (git keeps the history).
   - **Prune legacy `- boot:` lines** left inside `journal/_current.md` by pre-v1.5.0 brains — but only
     **after** they have been counted into the rollup (the boot event now lives in the activity ledger
     only); deleting them while Step 9b's window still straddles the upgrade would deflate boot counts.

---

## Tool Check

If `tools/check.js` exists: run `node tools/check.js`. Address any errors before reporting done.
If not available: the quality gate in Step 6 is the manual equivalent. (`tools/check.js` is an
optional Cortex utility; CORE never requires it — the gate stands on its own.)

---

## Report Format

The report should make the **rewrite** visible — what *changed*, not only what was added — so the
"different, not just bigger" intent is auditable.

```
Consolidated:
  - N knowledge nodes added: {list with cluster}
  - N knowledge nodes REWRITTEN/updated: {list — note what changed}
  - N contradictions reconciled: {old-node → resolution (superseded / contradicts-linked / flagged)}
  - N lessons added: knowledge/lessons/{names}
  - N registry entries updated: registries/{tables}
  - N artifacts stored: references/raw/{filenames} (_index.md entries + `source`; `content_hash` outside git)
  - N playground(s) closed: {task-ids} → playgrounds/archive/{year}/ (asset manifest written; durable conclusions distilled)
  - N items discarded (temporal noise / superseded scratch)

Journal trimmed to N lines (budget: 80).
BRAIN.md updated: field bumped to {date}.
```

---

## Worked Mini-Example

> Situation: session on an API integration left two journal notes and a closed playground.

**Journal items:**
- "Retry logic must use exponential backoff with jitter — learned after 3 rate-limit failures."
- "Auth token cached per-request; should be cached per-session for performance."

**Playground `feat-88-api-client/`:** contains a working implementation draft and a raw OpenAPI spec export.

**Step 1 — Classify (scan journal + playground artifacts):**
- Retry note → lesson (specific failure → reusable principle).
- Token caching note → durable knowledge / pattern (performance decision that recurs).
- Implementation draft (playground scratch) → conclusion already distilled into the two notes; not promoted, archived with the playground.
- OpenAPI spec → large verbatim artifact → `references/raw/` (record `source`, plus `content_hash` outside git, on the distilled node).

**Step 2 — Atomicity test:** both notes are distinct concepts; two separate nodes.

**Step 3 — Generalize:**
- `exponential-backoff-jitter.md` (not `feat-88-retry-fix.md`).
- `auth-token-session-cache.md`.

**Step 4 — Place & link:**
- `knowledge/api-integration/exponential-backoff-jitter.md` — `type: lesson`; link `[[auth-token-session-cache]]`.
- `knowledge/api-integration/auth-token-session-cache.md` — `type: pattern`; link `[[exponential-backoff-jitter]]`.
- `references/raw/openapi-spec-v2.yaml` + `_index.md` entry + distilled `knowledge/api-integration/api-spec-summary.md` (`type: reference`).
- Register all three in `knowledge/api-integration/_index.md`; ensure cluster listed in `knowledge/INDEX.md`.

**Step 5 — Dedupe:** INDEX search shows no prior `auth-token` node → create new.

**Step 5a — Reconcile:** an existing `[[auth-token-handling]]` node says "cache per request." The
new finding supersedes it → **rewrite** that node to per-session, add `> Changed {date}: per-session
caching, because per-request re-auth was the latency cause`, and record the `supersedes` edge.
(The brain is now *different*, not just bigger.)

**Step 6 — Gate:** frontmatter filled; both nodes < 150 lines; MOC-reachable; no broken links. Pass.

**Outcome:** playground closed to `playgrounds/archive/{year}/feat-88-api-client/` (draft not promoted); one node rewritten + one reconciliation logged; journal
trimmed to 22 lines; `BRAIN.md` `updated:` stamped.

---

## Journal Breadcrumb Contract (the cheap, always-on safety net)

Consolidation **consumes** the journal breadcrumbs: Steps 1–6 route the durable ones into the wiki and
Journal Trim drops the rest (a breadcrumb is a *candidate*, not a promotion). What a breadcrumb is (a
best-effort, fixed-cost instruction, not governed by `capture_policy`), the structured session summary
written at a boundary, and the anti-verbosity rules (optional reading; consolidate runs without it): `references/capture-hooks.md`, "Journal breadcrumb
contract". Cadence: `templates/BRAIN.md`.

---

## Anti-Patterns

- **Do not just append:** consolidation must **rewrite** what a source touches. A run whose only
  effect is a longer wiki violated the rewrite-bias — the brain must be *different*, not just bigger.
- **Do not leave contradictions side-by-side silently:** reconcile (Step 5a) — supersede-and-rewrite,
  `contradicts`-link with a `## bias-check` note, or flag for a human. Never two unlinked conflicting nodes.
- **Do not persist temporal noise:** debug output is not a knowledge node.
- **Do not promote playground scratch wholesale:** distil the durable conclusion; leave the drafts,
  dead-ends, and superseded artifacts in the playground, archived at close (the "email" lesson).
- **Do not create orphan nodes:** every node must appear in its cluster `_index.md`.
- **Do not duplicate:** search first; update existing nodes rather than creating parallel ones.
- **Do not route persona content:** the brain has no identity directory. Hard project constraints → a knowledge node; agent behavior rules → offer the exact text for the user's own `AGENTS.md` (outside the SYNAPTIC block) or user-level instructions, and write it only on their explicit instruction; never into the brain.
- **Do not embed verbatim artifacts inline:** large files go to `references/raw/`; knowledge nodes hold distilled facts + a link.
- **Do not treat `content_hash` as a must-sync index:** it is an authored fact captured once; nothing recomputes it automatically.
- **Do not skip the quality gate:** a node registered in the MOC but failing the gate is worse than no node.

For a recoverability gap in an owner skill, propose a registries/skills.md row under contract.md §7; registration remains owner-approved. Do not copy skill code or run registry text.
