<!-- summary: The node contract — one home for the frontmatter schema (fields, enums, read semantics, lifecycle, typed edges), the skill-side default autonomy tiers, the work-item formats (proposals, tasks, playgrounds), and roots and manifests (brains and node stores). -->

# Node contract — frontmatter schema + default autonomy tiers + work items

> **One home.** This file is the only skill-side definition of the frontmatter schema and of the
> default autonomy tiers (the typed-edge vocabulary stays in `references/weave.md`, §4 below), of the
> work-item formats (§6), and of roots and their manifest keys (§8).
> consolidate, audit, handover, maintain and the node template point here; `tools/check.js`
> (`STATUS_ENUM`) is the mechanical enforcer where Node exists. `templates/` copies into every brain
> and drifts, so the node template keeps only the field list plus a short gloss a skill-less agent can
> work from. Adding an **optional** field never bumps the brain `schema_version`.

## 1. Fields

| Field | Required | Values | Read semantics |
|---|---|---|---|
| `description` | yes | one self-contained line | what a cold agent needs to know without opening the node (MOC lines carry their own routing text: `references/consolidate.md` Step 4) |
| `type` | yes | `knowledge` \| `pattern` \| `playbook` \| `decision` \| `reference` \| `lesson` \| `registry` | — |
| `status` | yes | `active` \| `stale` \| `archived` | missing → a `check.js` ERROR, never a default; an **unknown/mistyped** value reads as **`untriaged`** (neither trusted-current nor stale), never silently promoted to `active` |
| `updated` | yes | `YYYY-MM-DD` | stamped only when the node is actually rewritten (never from mtime, never mass-stamped) |
| `tags` | yes | list | the faceted-search / future index surface |
| `lifecycle` | no | `project` \| `area` \| `resource` \| `dormant` | absent → `area`; a label, never a filter (§3) |
| `source` | no | path / URL / "session YYYY-MM-DD" / work locator | provenance: every claim traceable to its origin. A node written from work cites a qualified locator: `T<n>/L<k>` (brain task, log line in its `tasks.md`), or `path:line@commit` for another tool's document (commit when in git) |
| `content_hash` | no | `sha256-lf:<12 hex>` \| `TBD` | brains **outside git** only; legacy `git:` / `sha256:` = unverifiable. Commands: `references/fingerprint.md` |
| `confidence` | no | `high` \| `medium` \| `low` | how settled the knowledge is |
| `evidence` | no | one level of the root's declared `evidence_levels` (§8) | what kind of proof exists, independent of `confidence`. A compound claim is written as its **floor**, the weakest level it claims; the body keeps the detail. Off the declared ladder, or set where no ladder is declared → a `check.js` WARN |
| `true_since` / `learned_on` | no | `YYYY-MM-DD` | bi-temporal recency: when the fact became true vs when the brain captured it |
| typed edges | no | §4 | the frontmatter wikilink **is** the edge |

A `## bias-check` section in the body records what is not yet known, contradicting evidence, and the
conditions under which the node would change.

## 2. `status` vs `lifecycle` — two orthogonal fields

`status` answers *is this content current and correct?*; `lifecycle` answers *what kind of attention
does it need (live, standing, reference, parked)?* The tokens `archived` / `dormant` differ on purpose
so the two enums never collide.

- **Neither field hides a node.** `lifecycle` labels; `status` flags — a stale-but-relevant node is
  **flagged (`⚠ stale`), not hidden**. Audit and handover read ALL statuses and ALL lifecycles: a
  binding `lifecycle: dormant` + `status: active` decision MUST still appear in a handover brief.
- **Combined example:** `status: active` + `lifecycle: dormant` is valid (true content, finished
  project). Flip `lifecycle` for actionability changes; reserve `status: archived` for superseded or
  dead content (pair it with a `supersedes` edge). An archived node keeps its `_index.md` line and SHOULD
  get the suffix ` (archived — superseded by [[successor]])` on its routing text, so the MOC stays honest
  (same idea as the optional ` (dormant)` suffix; no `check.js` change is needed).
- **Typos:** an off-vocabulary `status` reads as `untriaged`; an off-vocabulary `lifecycle` reads as
  `area`. `/synaptic-audit` Step 1b surfaces both (advisory).

## 3. Lifecycle axis (optional actionability label)


Knowledge nodes (and registries, where meaningful) MAY carry one optional frontmatter field —
`lifecycle:` — that labels **what kind of attention a node needs** (live effort, standing
responsibility, someday reference, cooled off). Audit and handover read it. It is **not a load
filter**: retrieval always goes through the MOCs, and a node's lifecycle never decides whether it is
read. It applies to `knowledge/**` and
`registries/` only; it is **never** used on `playgrounds/` or `journal/` (those are the separate
raw/working layer, governed by consolidation, not by a lifecycle field). Adding it does **not** bump
the brain schema — it is additive optional frontmatter, the same class as typed edges and provenance.

**Field + values (closed enum, exactly four):**

```yaml
lifecycle: project | area | resource | dormant
```

- `project` — a disposable **hot node**: a live, time-boxed effort. Links OUT to durable nodes.
- `area` — an ongoing responsibility / durable domain node with no end date. **The default for
  un-tagged nodes.**
- `resource` — reference material relevant *someday*, not current work.
- `dormant` — cooled off: kept for the record. Reversible (see below).

**Default / absent (backward-compatible).** A node **without** `lifecycle:` is treated as **`area`**.
Absence is legal, never an error; a skill-less or older-skill agent that does not understand the field
simply ignores it.

**MOC visibility is unaffected:** a node's lifecycle never removes it from its cluster `_index.md`
(de-registration would orphan it). *(Before v1.6 this section also defined a "default-load set";
nothing ever consumed it, so it was dropped — decision X11.)*

**Archive-don't-delete demotion (reversible cooling, never a delete).**

- **Demote:** flip `lifecycle: dormant`. Keep the file in place; keep its `_index.md` entry
  (optionally append " (dormant)" to its routing text so the MOC stays honest); keep all its
  `[[wikilinks]]` and typed edges intact. Archiving must not sever the graph.
- This is **decoupled from `status`** — demotion flips `lifecycle` **only**; do NOT also set
  `status: archived`. `status` stays the orthogonal editorial-trust field (a node can be
  `status: active` + `lifecycle: dormant`).
- **Promote (reverse):** flip `lifecycle:` back to `project` / `area` when it becomes live again —
  a single-field edit, no other change required. Nothing was deleted, so nothing is lost.
- **Boundary with hard delete:** deletion stays a separate, explicit, approval-gated
  `/synaptic-maintain` action ("archive-before-delete"). The lifecycle `dormant` flip is the softer,
  in-graph, reversible step *before* any maintain-delete.

**`project`-links-out convention (no new `type:` token).** `project` is a *lifecycle* value, not a
`type:`. A project node keeps a normal `type:` (usually `knowledge` or `decision`) and carries
`lifecycle: project` — the `type:` enum is unchanged. A project node SHOULD carry ≥1 outgoing typed
edge (`relates_to` / `depends_on` / `part_of`) to a durable `area`/`resource` node, so when it is
cooled to `dormant` the durable knowledge survives independently. Audit/weave may flag a `project`
node with **zero** outgoing durable edges — a diagnose-only finding, never an auto-fix.


## 4. Typed edges (frozen vocabulary)

Optional frontmatter wikilink lists; the frontmatter wikilink **is** the edge. The frozen vocabulary,
its inverses, the block-list (parser-safe) form and the `part_of` misuse rule are defined once, in
`references/weave.md` ("Frozen typed-edge vocabulary"); the node template lists the same keys.

## 5. Autonomy tiers — the skill-side default

**Precedence:** if the brain's own `harness/guardrails.md` (deployed into the harness) has an Autonomy
Tiers table, **that table governs entirely**, and an action it does not name is **PROPOSE-THEN-APPROVE**
(a default must never loosen a stricter brain). This table applies **only** to a brain whose
guardrails have no tier table at all (an older brain). New brains get a copy of it from
`templates/harness/guardrails.md` at init, so a later change to this default reaches only table-less
brains; it never rewrites a brain's guardrails.

Every automated edit is **diff-traced, git-reversible, and archive-before-delete**. The tier sets how
much approval is required.

| Tier | Scope | Examples |
|---|---|---|
| **AUTO** (bounded + reversible) | Act without asking; the change is small, reversible, and on record. | Append a journal breadcrumb · reindex / regenerate a derived cache · author the `contradicts` / `supersedes` edge for a pair the user confirmed · capture a decision EXPLICITLY stated in the session · fix a broken `[[wikilink]]` · consolidate may add a proposal row (a candidate nobody committed to; reversible). |
| **PROPOSE-THEN-APPROVE** | Draft the change and surface it; apply only on a yes. | Promote a node / merge or split nodes · restructure a cluster or MOC · rewrite an existing node during consolidation · author a `contradicts` / `supersedes` edge the user has not confirmed · change a registry's schema · supersede a page's substance · promote or drop a proposal. |
| **HUMAN-ONLY** | Never automate; the human does it (or explicitly directs it each time). | Delete knowledge · purge / burn anything beyond a consolidated playground · edit persona/behavior (lives in the harness, not the brain) · irreversible ops (force-push, schema migration, secret rotation). |

**Promotion in the PROPOSE-THEN-APPROVE row.** *Promote a node* includes **cross-brain promotion**: a
child brain's node becomes a node of a parent's store (procedure: `references/promote.md`). *Promote
or drop a proposal* is **proposal → task** inside one brain (§6, *Promotion*). Each needs its own
approval.

Self-improving is bounded and reversible only: structural change is propose-then-approve; deletion
and persona are human-only.

## 6. Work items — proposals, tasks, playgrounds (v1.7)

One pipeline, one shape: an **index table plus one folder per item that needs more than a row**.

```
proposals/INDEX.md   ── promote ──▶   tasks/INDEX.md   ── grows large ──▶   playgrounds/<id>/tasks.md
(candidates)                          (every task, one row)                 (only when the resume test fails)
```

**Nothing exists until it is used.** A new brain has no `proposals/` and no `tasks/`; the first
proposal or task creates its index from `templates/proposal-index.md` / `templates/task-index.md`.
No empty ceremony.

**Adopting the index in an older brain (gradual; old work is never stranded).** Whenever
`tasks/INDEX.md` is first created in a brain whose journal lists active playgrounds (by the
`/synaptic-upgrade` offer, the first task, the first playground or a promotion), the same step registers
each listed playground whose folder exists as an open legacy row: the next free `T<n>`, `[ ]`, a title
from its journal entry, `home: playgrounds/<id>/`, `from: —`, an empty `note`, that day's `updated`. The
folder is not touched. A listed entry with no folder is reported to the owner, not registered (an open
row must resolve). The journal list then becomes the pointer line (*Registry of playgrounds*, below).
New work uses the new shape; converting a legacy playground to a `tasks.md` is optional, per item, and
only on the owner's request. Until the index exists nothing changes: declining the upgrade offer leaves
the journal list in charge, and the owner may adopt at any time by asking.

**Ids.** `P<n>` and `T<n>`, one sequence each per brain (`P1`, `P2`, …), never reused, never
renumbered. A row that is done or dropped keeps its id.

**Not every "proposal" is a `P<n>`.** A change that maintain or consolidate drafts for approval (a merge,
a rewrite) is an approval request, not a work item; only a candidate the owner may want to do later
gets a `proposals/INDEX.md` row.

**Stale work items:** a row not updated within its `stale_after` (when the brain sets one) or 14 days is
stale. Audit and the situation report use the same rule.

**Status vocabulary (one, for every work item and every task line):**

| Mark | Meaning | Rule |
|---|---|---|
| `[ ]` | open | the default |
| `[x]` | done | only with observed proof: a path, a result, a link (for a promoted proposal, its `T<n>`). No proof → it stays open |
| `[-]` | dropped | always with a reason |

A checkbox grants no approval: ticking `[x]` never authorises an action the autonomy tiers (§5) gate.

**`tasks/INDEX.md` row:** `| id | status | title | home | from | note | updated |`

- `home` is one of (brain-relative paths; another tool's file is resolved from the workspace root): `inline` (a small task: the row **is** the task); `playgrounds/<id>/tasks.md` (or
  `playgrounds/<id>/` for a playground without a `tasks.md`, such as one moved from an older journal);
  `playgrounds/archive/<year>/<id>/tasks.md` once the playground is closed; an
  `odd/tasks/<feature>.md` file (or another tool's task file), **read in place, never copied**; or
  `proposals/P<n>-<slug>/` when the details still live with the proposal.
- `from` is `P<n>` when the task was promoted from a proposal, else `—`.
- `note` is the proof when `[x]` (a path, a result, a link) or the reason when `[-]`; empty while open.
- Opening a playground for an existing task changes that row's `home`: same row, same `T<n>`, never a
  second row.
- `updated` is `YYYY-MM-DD`, stamped when the row (or its home) actually changes.
- `tools/check.js`, where code runs, checks both indexes: an open row's brain-side `home` must resolve
  and `[x]` must carry a note (errors); a closed row whose home is gone is a warning; a home outside the
  brain is listed as unverified, never judged.

**`proposals/INDEX.md` row:** `| id | status | title | from | to | note | updated |`

- `from` is the provenance: a journal date, a node, a session (`session YYYY-MM-DD`).
- `note` is the proof or the reason, as for tasks.
- `to` is `T<n>` once promoted (*Promotion*, below), else `—`.
- A proposal that needs more than a row gets `proposals/P<n>-<slug>/` with its details and references.

**Promotion (proposal → task; the one home of this procedure).** PROPOSE-THEN-APPROVE (§5): the owner
approves each promotion. Then the agent:

1. takes the next free `T<n>`;
2. writes the task row with `from: P<n>` and a `home`: a playground if the resume test (below) fails;
   otherwise `inline`, or the proposal's `proposals/P<n>-<slug>/` when its details live there;
3. sets the proposal row to `[x]` with `to: T<n>` and the task id as the proof in `note`;
4. stamps `updated` on both rows.

Never renumber; never delete the proposal row. Dropping a proposal is `[-]` with the reason in `note`,
also owner-approved. Consolidate may add proposal rows (AUTO in the default tiers) and list candidates to promote; it never
promotes by itself. Promotion grants no approval for the work itself: the task's actions stay gated by §5.

**The resume test (the playground gate, workflow-neutral).** Open a playground, with a `tasks.md`, only
when the work is **not** resumable from the request plus the work's current state: a diff, a document,
a spreadsheet, whatever the work is. Otherwise the task is one `inline` row. No git assumption, no
workflow assumption.

**`playgrounds/<id>/tasks.md`** (template `templates/tasks.md`) has five parts: a header (goal, owner,
links); `## Specs` (`S1`, `S2`, … quoted verbatim from the requester, assumptions marked);
`## Tasks` (`- [ ] T1 (S1) what · proof`, optional `Risk:` line naming an action the task needs that
§5 gates as propose-then-approve or human-only); `## Log` (`L1` = the original request
verbatim, then dated, append-only lines); `## Key Learnings` (1–5 items, the first thing consolidate
reads). Task ids inside a `tasks.md` are local to that file; its brain-level row has its own `T<n>`, and a
reference from outside the file uses the qualified form `T7/T1` (brain task `T7`, its local `T1`). The shape is compatible with ODD task files; Synaptic adopts the artifact, not a workflow.

**The work record is append-only and archived, never deleted.** Closing a playground moves the whole
folder to `playgrounds/archive/<year>/<id>/` and rewrites the row's `home` to it; nothing is deleted
(procedure and preconditions: `references/consolidate.md`, *Playground Artifact Scan & Closing Flow*).
Work whose home is outside `playgrounds/` is not moved: its record stays with its owner.

**`playgrounds/<id>/scratch/`** holds intermediates (images, generated files, data pulls): the
playground's **local-only assets**. It is never consolidated unless `tasks.md` or an artifact references
a file in it, never audited, and moves with the playground at close; the close writes an asset manifest
(name, size) into `tasks.md` so a reader elsewhere knows the assets existed. In a git brain,
`playgrounds/.gitignore` (`*/scratch/` and `archive/*/*/scratch/`) keeps it out of history at both
depths; anything outside `scratch/` is tracked. Archived assets may be deleted at any time without loss
of record (`git clean -X`, scoped to one archive year). A `scratch/` that git already tracks
needs `git rm -r --cached` once, with the owner's OK. A synced folder still syncs it (accepted: the point is no history bloat).

**Read sources in place (SRC-1).** A task file another tool owns (`odd/tasks/*.md`, a host's task list)
is linked from a row and read where it is. Synaptic never copies it into the brain.

**External-owner mode.** When another harness owns task files, the brain's row points at that file, no
brain-side `tasks.md` is created for that work, and a playground for it (if any) holds analysis only. The
external file is never copied or reformatted, and is read tolerantly: sections are located by heading,
checkboxes and any section after the log are not assumed, and progress without checkboxes is "not
stated", never 0 of 0. The mode is decided once, at init or on first detection of such files (ask the
owner when it is ambiguous), and recorded as one `Task files:` line in `BRAIN.md`; it is not inferred
per session. Worked example: `references/consolidate.md`, *External-owner mode*.

**Registry of playgrounds.** A playground is registered by a row in `tasks/INDEX.md` whose `home` is its
`tasks.md` (its folder, for a legacy playground); opening the first playground creates the index if it is
absent. An older brain without the index keeps the journal's *Active playgrounds* list until the index is
first created (`/synaptic-upgrade` offers it, never forces it; the first task creates it anyway); the
listed playgrounds then become legacy rows (*Adopting the index in an older brain*, above), and that
journal list holds only a pointer to the index.

## 7. Skills portability — data-only registry

On the first owner-approved registration, copy templates/skills-registry.md to registries/skills.md
and link it from registries/_index.md. A row records name, purpose, source, recovery instructions,
installed location/scope, SKILL.md fingerprint, whether scripts exist, and last verified date.
Source is a team/personal repository ref or local-only. Unknown values stay TBD. It records no skill
code and installs nothing. Prefer one team repository plus a personal one; host-specific packaging
and syntax must be verified before suggesting them.

Audit reads local files only: if an explicitly resolved, authorised skill folder lacks SKILL.md,
report skill-missing; unresolved scopes or plugin layouts are unknown. Compare a recorded fingerprint
using references/fingerprint.md, Whole-file fingerprint (sha256-lf:12hex), only when the normalised
file bytes can actually be read and hashed; otherwise fingerprint drift is unknown. If hashing
would require registry text in command arguments, leave it unknown in this file-read-only cut.
Source-ref drift is unknown in this read-only cut. A local-only source is a recovery risk.
No registry field is interpolated into shell code, an executable name, argv or an eval expression.
Recovery text is displayed inertly and never executed. Use a fence longer than any backtick run in
the text if printing commands; redact private repository paths from shareable handovers.

Init may display recovery guidance; consolidate may propose a row; registration requires approval.
None of these readers installs, edits or deletes the owner's skills. Existing skill provenance and
delete/overwrite protection in command-discovery remains in force.

## 8. Roots and manifest (brains and node stores)

A **root** is the folder whose nodes follow this contract. Its **manifest** is the frontmatter of one
root file, so the manifest's location *is* the root: there is no free root path to mis-set.

| Kind | Manifest | Nodes | Boots |
|---|---|---|---|
| brain | `BRAIN.md` frontmatter | `knowledge/**` | yes: the one boot brain of its workspace |
| node store | `INDEX.md` frontmatter with `synaptic: store` | every `.md` under the folder | never |

A **node store** is a folder of nodes that meets §1 (fields), the MOC chain and the link rules below,
and nothing else: no `BRAIN.md`, harness, journal, capture or work items. It fits curated docs that
another owner maintains in place, such as a shared library or a handbook. Adopting one:
`references/init.md`, *Adopt existing docs as a node store*.

| Key | In | Default | Meaning |
|---|---|---|---|
| `synaptic` | store `INDEX.md` | absent: not a store | `store` marks the folder as a node store |
| `links` | brain or store | `wikilink` | `wikilink` \| `markdown` \| `both`: which link syntax makes edges and MOC membership; any other value is an ERROR |
| `exclude` | brain or store | `[]` | path prefixes under the node root that are not nodes (payloads), matched on whole path segments |
| `evidence_levels` | brain or store | absent | ordered list, weakest first; validates the optional `evidence` field (§1) |
| `parts` | brain | absent: every part | list of the parts this brain uses (*Parts*, below) |
| `mounts` | brain | `[]` | node stores this brain reads in place, as paths relative to the brain folder (*Mounts*, below) |
| `fixture` | brain | absent | `true` marks a test or benchmark brain. It boots as usual when its folder is the CWD, but is never resolved or announced for work that reaches it from another folder (`references/multi-folder.md`) |

In a brain, nodes, edges and `exclude` are scoped to `knowledge/`; with `links: markdown` or `both`,
Markdown-link existence is checked brain-wide (every `.md` outside `templates/`, `references/raw/`,
`audits/` and `playgrounds/archive/`), so a dead link in `journal/` is an ERROR too. A store that is not mounted is reached with relative
Markdown links, as out-of-root files (existence-checked, never edges). Only `tools/check.js` and its
readiness block read the manifest today; other tools see a brain's `[[wikilinks]]` only, so search,
MCP, export and the graph page do not cover mounts yet.

**Parts.** `parts:` in `BRAIN.md` lists what a brain uses: `knowledge` (always on), `registries`,
`references`, `tasks` (with `proposals/` and `playgrounds/`), `journal` (with capture hooks) and
`harness` (rules and setup record). **Without the key every part is on**, as in any brain made before it.

A part that the list leaves out is off on purpose. No procedure creates it, writes to it, asks for it,
deploys its hooks or reports it as missing or low; a step that only serves it is skipped. What would
have gone there goes to a part that is on, or the owner is told that it has no home. Turning a part on is
the owner's choice: add its name, then create its folder from `templates/`. Nothing is migrated. A folder
that exists but is not listed is reported once, never deleted.

The key guides agents; scripts do not read it. A capture hook already installed for every folder, or the
VS Code helper, would still create its own folder (`journal/_activity/`, `harness/setup/`). Wire neither
for a brain without that part, and tell an owner who has such a hook.

`parts: [knowledge, registries, references]` is a **wiki-only** brain (`templates/BRAIN.wiki.md`). It
boots, so it is for people who open an agent *in* it. Knowledge that other projects inherit is a node store.

**Resolution** (`node tools/check.js <folder>`):

1. `<folder>/BRAIN.md` exists → brain. If `<folder>/INDEX.md` also declares `synaptic: store` → ERROR
   (a store must not carry `BRAIN.md`).
2. Else `<folder>/INDEX.md` declares `synaptic: store` → store.
3. Else → brain, so a folder with neither reports `BRAIN.md is missing`.

**A store never boots and never carries `BRAIN.md`.** Boot reads `.synaptic/BRAIN.md` or the brain a
`BEGIN:SYNAPTIC` bridge points at, and a store has neither. A store's files are merged into every
repository that inherits it, so a `BRAIN.md` there would become a second boot brain in each of them:
the multi-brain case deferred to v2.0 (`ROADMAP.md`).

**A store run.** MOC files (`INDEX.md`, `_index.md`, `README.md`) and `exclude` prefixes are not nodes.
Brain-layout folder names mean nothing in a store: `templates/`, `audits/`, `references/raw/` and
`playgrounds/` hold ordinary nodes. Node checks run as for a brain (frontmatter, kebab-case and unique
filenames, MOC coverage, links, non-live artifacts, soft budget, staleness); brain-only checks
(layout, registries, the references index, work items) do not. A store with 0 nodes is an ERROR; a
brain with 0 nodes stays legal. The run prints a node line such as ``15 nodes in store `library` ``.

**Mounts.** `mounts: [../library]` in `BRAIN.md` lets a brain link into a store that another owner
maintains in the same repository. The store stays where it is and never boots.

- **Read-only from here.** Never write into a mount, capture into it or fix it in place: change it at
  its owner (`references/promote.md`), and it arrives by git. To say something different in this brain,
  write an own node with `supersedes: "[[library/<path>]]"`; the mounted node is not archived.
- **Name.** The mount is called like its folder (`library`). A name already used by a folder of the
  brain, a cluster or another mount is an ERROR.
- **Links.** `[[library/<path>]]` or, with `links: markdown` or `both`, a relative Markdown link. A bare
  `[[stem]]` only ever means an own node. `knowledge/INDEX.md` must link each mount's `INDEX.md`.
- **Checked:** the folder exists, is a store, is outside the brain folder and inside its git repository
  (without git, inside the brain's parent folder; symlinks are followed first). Any failure is an ERROR.
- **Counted apart.** The run prints each mount's nodes and the links into it; the brain's own numbers do
  not change. What is inside the store is its owner's to check: `check.js <brain> --deep` checks it too.

**Markdown links** (`links: markdown` or `both`; in `wikilink` mode they stay invisible):

- Read: inline links `[text](target)` and images `![alt](target)` in prose (code fences, inline code
  and comments are skipped), with an optional `<target>` wrapper and `"title"`. The `#fragment` is
  dropped and the target is percent-decoded.
- Skipped: URLs (`scheme:`), `//host`, anchor-only `#x`, empty targets. A root-absolute `/path` is a
  WARN and is not checked: write it relative.
- A target resolves from the containing file. Missing → ERROR (`broken Markdown link`), in MOC files
  too: in `markdown` mode the hub alone makes a node reachable. Every path segment must match the
  on-disk name exactly; a segment that differs only in case is the same
  ERROR, naming the on-disk spelling, on every filesystem, because Linux and GitHub do not resolve it.
  Typed-edge paths follow the same rule. Wikilink resolution is not changed by it.
- An existing node `.md` in the root → an edge and MOC membership. Anything else that exists (a MOC, an
  excluded file, a non-`.md` file, a folder, a file outside the root) → fine, never an edge. Images
  are never edges.
- `markdown` mode ignores `[[wikilinks]]` everywhere, typed edges included; `both` reads both.
  Typed-edge values as paths: `references/weave.md`.
- Not parsed (no edge, no check): reference-style links `[text][ref]`, link text with nested
  brackets, a target with an unencoded space (write `%20` or `<…>`). A `)` inside a target ends it
  early and reads as a false `broken Markdown link`: write `%29` or wrap the target in `<…>`.
