<!-- summary: The weave pass of /synaptic-maintain (graph-gardening) — propose missing typed-edge [[links]] (propose-never-write), flag under-connected nodes, detect concept gaps, suggest merges, promote recurring themes. -->

# Weave pass — `/synaptic-maintain weave` (graph-gardening)

A named pass of `/synaptic-maintain`: a deliberate re-wiring and connection-quality pass over the brain.
`/synaptic-maintain` runs it as its weave leg; `/synaptic-maintain weave` runs it alone (the 1.6 alias
`/synaptic-weave` remains available in this candidate). Run periodically or on
demand. Distinct from `/synaptic-audit` — see the table below.

---

## /synaptic-audit vs /synaptic-maintain weave

| | `/synaptic-audit` | `/synaptic-maintain weave` |
|---|---|---|
| **Focus** | Correctness & health | Connection quality & completeness |
| **Finds** | Broken `[[links]]`, orphans, stale nodes, missing frontmatter, budget violations | Missing edges, thin clusters, implied-but-unwritten concepts, near-duplicates, underused themes |
| **Output** | Pass/fail health report | Proposals for human/agent confirmation |
| **Frequency** | After each significant consolidation session | Periodically (e.g. after every 10+ new nodes) or on demand |

---

## The five weave passes

Run all five, in order. After each pass, present proposals to the user (or log them in
autonomous mode) — **never auto-rewrite** without confirmation.

### Pass 1 — Missing links (shared context) + proposed typed edge

For each pair of nodes that share 2+ tags, share significant terms in their descriptions,
or are co-cited from a third node but do not link to each other:

- Propose: add `[[node-b]]` to node-a and/or `[[node-a]]` to node-b.
- **Also propose a typed edge type** from the frozen vocabulary (below) — name the *relationship*,
  not just the link. State both reason and type: "shared tags `[ci, deployment]` → propose
  `relates_to`" or "`[[deploy-playbook]]` operates on `[[deploy-service]]` → propose `applies_to`."
- **Propose, never auto-write.** Weave only *suggests* the type; the human/agent confirms before
  anything is written. The agent never infers an edge into existence — edges are authored (C5; no
  auto-discovery claim).
- Author **one direction only**; the inverse is grep-computed, never stored (e.g. author
  `depends_on`, do not also write `required_by`).

**Frozen typed-edge vocabulary (single source of truth — author one direction, inverse via grep):**

| Edge (authored) | Inverse (grep-computed) | Use when |
|---|---|---|
| `relates_to` (default; absorbs `documented_in`) | `relates_to` | general association; the safe default |
| `depends_on` | `required_by` | A needs B to function |
| `supersedes` | `superseded_by` | A replaces/obsoletes B |
| `contradicts` | `contradicts` | A and B make incompatible claims |
| `applies_to` | (lateral) | playbook/process → the situation/system it governs |
| `causes` | `caused_by` | A produces/triggers B |
| `part_of` | `has_part` | real composition (system→subsystem→component) |

> **`part_of` misuse rule:** `part_of` is for **real composition of entities**, NOT to mirror the
> folder/cluster a node is filed in (that is what the MOC already does — protects C4). Default to
> `relates_to` when unsure.
>
> **Parser-safe form:** typed edges are authored as block-list `[[wikilinks]]` in frontmatter
> (`- "[[x]]"`), never inline (`depends_on: [[x]]` mangles the parser). The frontmatter wikilink
> **is** the edge — never a separate edges file or derived index.
>
> **Path values (Markdown link mode):** in a root whose manifest sets `links: markdown` or `both`
> (`references/contract.md` §8), a typed-edge value may also be a relative `.md` path, resolved from
> the node's own folder (`- ../styles/grid.md`). `markdown` mode reads only paths; `both` reads paths
> and wikilinks. A missing path is a `check.js` ERROR (`broken typed edge`). In `wikilink` mode a path
> value is ignored. The vocabulary stays frozen and one direction is still the only one authored.
>
> **Additive-no-bump:** typed edges are backward-compatible optional frontmatter. Adding them must
> **NOT** bump `schema_version` (the BRAIN.md schema/format key) or trigger `/synaptic-upgrade`.

**Reading typed edges.** Reading a node's *outbound* edges is part of reasoning over it; no tool is
needed. The *inverse* (what supersedes, depends on, or points at this node?) is never stored, so it
is computed on demand, for any key `K` and node `X`:

- **Where code runs:** `node tools/graph.js <brain> --neighbours X --type K --direction in`.
- **Where it does not:** grep `knowledge/` for `"[[X]]"` and keep the hits inside a file's
  frontmatter whose nearest key line above them is `K:` (the parser-safe block-list form puts each
  target on its own line under its key). A body `[[X]]` is a plain link, not a `K` edge. In
  Markdown link mode, also grep for `X.md` under the same rule; `tools/graph.js` does not read path
  values yet, so this grep is the way there.

Edges with a named reader today:

| Edge | Question it answers | Read by |
|---|---|---|
| `supersedes` | Is this still current, and what replaced it? (inbound) | the status rule below: `references/situation.md`, `references/handover.md` (Reading rule), `references/synthesize.md` |
| `contradicts` | What disagrees with this claim? (both directions) | `references/consolidate.md` Step 5a and the reconcile leg of `references/maintain.md` |

**The status rule (every procedure that relies on a node):** before relying on a node, read its `status`. If `archived`, follow to its successor (the node whose `supersedes` names it; repeat while that one is archived) and say so. If archived with no successor, treat it as what was believed before and say that no replacement is recorded.

*When the semantic layer is available (roadmap):* use embedding similarity to catch
non-obvious relations that shared tags miss. It still only **proposes** — GraphRAG is cited as
*the direction* (multi-hop relational retrieval), not an auto-discovery claim.

### Pass 2 — Under-connected nodes (≤1 link)

List every node in `knowledge/` that has 0 or 1 outgoing `[[wikilinks]]`.

- For each: propose the most plausible links (to nodes in the same cluster, or to a
  registry/reference it clearly relates to).
- If no plausible link exists: flag as a true orphan — propose either placing it in a cluster
  `_index.md` that references it, or moving it to `references/` if it is purely a lookup doc.

### Pass 3 — Concept gaps

Scan every node for concepts that are **referenced by name** (in body text or frontmatter
descriptions) but have no corresponding node:

- If a concept appears in 2+ nodes with no home: propose creating a new node for it.
- If a MOC (`_index.md` or `INDEX.md`) lists a cluster or entry that has no corresponding
  file: flag as a phantom — propose creating the node or removing the entry.
- Present the gap list before writing any new nodes.

### Pass 4 — Near-duplicate proposals

Search for nodes whose titles, descriptions, or tag sets overlap significantly:

- Propose merges: "nodes `[[topic-a]]` and `[[topic-b]]` appear to cover the same concept —
  merge into one, with the other redirecting?"
- Do not auto-merge. Present the full content of both nodes so the user can judge.
- If the user declines a merge, note it in the node's frontmatter as
  `weave-reviewed: "not-duplicate — differs because …"` to suppress future proposals.

> **Deletion ledger:** a confirmed merge, move or archive records a one-line ledger entry — the
> standing rule in the `/synaptic-maintain` CORE-safety contract (`references/maintain.md`).

### Pass 5 — Theme promotion (journal/playground → knowledge)

Review `journal/_current.md` and any open `playgrounds/` (skip this pass if `parts:` leaves both out):

- Apply the **2+-instances rule in reverse**: if a concept, pattern, or problem appears in
  2 or more recent journal entries or playground artifacts but has no node in `knowledge/`:
  propose promoting it to a new knowledge node (type: pattern or knowledge).
- State: "concept X appeared in [playground/feat-123] and [journal 2026-05-31] — promote?"

---

## Output format

Present the full proposal as a structured list before writing anything:

```
WEAVE PROPOSALS — {date}

Pass 1 — Missing links + typed edge (N proposals):
  - Link [[node-a]] → [[node-b]]: shared tags [x, y] — propose edge: relates_to
  - Link [[deploy-playbook]] → [[deploy-service]]: playbook operates on system — propose edge: applies_to
  - ...

Pass 2 — Under-connected (N nodes):
  - [[node-c]] (0 links) → suggest [[node-d]], [[registry-name]]
  - ...

Pass 3 — Concept gaps (N gaps):
  - "service-mesh" mentioned in [[node-e]], [[node-f]] — no node exists
  - ...

Pass 4 — Near-duplicates (N pairs):
  - [[node-g]] / [[node-h]] — similar descriptions; review for merge
  - ...

Pass 5 — Theme promotion (N candidates):
  - "slow query pattern" in playground/feat-99 + journal 2026-06-01 — promote?
  - ...

Apply all? (y/n/pick)
```

---

## Worked example (generic)

Brain: a software project brain with clusters `infrastructure/`, `ci-cd/`, `team/`.

**Before weave:**
- `[[deploy-checklist]]` (type: playbook, tags: `[ci, deployment]`) has 0 links.
- `[[rollback-procedure]]` (type: playbook, tags: `[ci, deployment]`) has 1 link.
- `[[incident-2024-03]]` in `knowledge/lessons/` mentions "blue-green" twice; no `[[blue-green-deploy]]` node exists.
- Journal last week mentions "flaky tests" three times; no node for it.

**Weave output:**
- Pass 1: propose `[[deploy-checklist]]` → `[[rollback-procedure]]` (shared tags: `[ci, deployment]`) — propose edge type `relates_to`.
- Pass 2: `[[deploy-checklist]]` has 0 links — also propose link to `[[ci-pipeline]]`.
- Pass 3: concept "blue-green" referenced in `[[incident-2024-03]]` but no node — propose `[[blue-green-deploy]]` in `ci-cd/`.
- Pass 5: "flaky tests" in journal (3x this week) — promote to `[[flaky-test-pattern]]` in `ci-cd/`?

**After confirmation:** 4 links added, 1 new node created, 1 new node proposed. Graph connectivity improved; orphans cleared.

---

## Semantic layer (roadmap)

When the semantic layer ships (embeddings over nodes), Pass 1 and Pass 3 will use vector
similarity to find non-obvious relations and gaps that shared tags do not surface. The
interface and proposal format stay the same — the detection engine improves silently.

---

> Weave proposes; the human or agent confirms. Never auto-rewrites silently.
