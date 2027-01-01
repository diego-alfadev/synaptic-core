# Coordinated brains: two peers that share knowledge

Status: draft design note for the roadmap; not a contract, not scheduled, nothing here is implemented.
It generalises one case and one large join between two brains. That is little evidence, so every
principle carries a mark:

- `observed`: it happened, once, in that case.
- `inferred`: a rule reasoned from what was observed or from an existing contract; not yet tested.
- `open`: no answer yet.

## 1. The problem

A personal assistant's brain and a project's brain with another owner are both alive. They differ in
owner, visibility and habits. Neither is a fork of the other, yet both have grown much of the same
knowledge. Each copy is maintained by someone, and the copies slowly stop agreeing.

**Peers** are two such brains: each boots in its own workspace, each is written daily, and neither
inherits from the other. The relations Synaptic already describes are different:

| Relation | Who leads | How knowledge travels | Where it is described |
|---|---|---|---|
| Parent and child | the parent, for its store | git: the child merges from the parent | [promote playbook](../../standalone/synaptic/references/promote.md) |
| Shared team brain | one brain, many contributors | pull requests into that brain | [ROADMAP](../../ROADMAP.md), Ecosystem |
| Multi-brain coexistence | undecided: needs arbitration | two brains active over **one** folder | [ROADMAP](../../ROADMAP.md), deferred to v2.0 |
| **Peers** | **depends on the kind of knowledge** | **no shared history to merge by default** | this note |

Peers do not touch the rule of one boot brain for each workspace. The question is not which brain
answers here, but **which brain keeps this fact**.

Three ways to run a pair were weighed:

| Way | What goes wrong or right |
|---|---|
| The personal brain leads and is poured into the other in batches | Both drift: the other side writes daily |
| The project's brain leads and is copied back | The copy ages |
| **One home for each kind of knowledge, a pointer in the other brain** | Advised and being tried; not proven |

## 2. Principles proposed

| # | Principle | Mark |
|---|---|---|
| 1 | Two brains with different owners can grow much of the same knowledge without either being a fork | `observed` |
| 2 | Each **kind** of knowledge has one home; the other brain keeps one line saying what is there and when to open it, within principle 12 | `inferred` |
| 3 | The home follows use: useful to build that project, the project's brain; useful in any project, the general brain; private or half-made, a playground until it is mature | `inferred` |
| 4 | Knowledge moves **once**, when a draft matures and goes to its home; there is no recurring sync | `inferred` |
| 5 | Text merges, meaning does not: both sides had given one task id to different things, and git flagged only part of it | `observed` |
| 6 | So an id needs an owner or a range for each side, and is qualified by its brain when it crosses | `inferred` |
| 7 | Merged or archived notes come back when a session holding the old map writes | `observed` |
| 8 | So a change of shape is announced, and open sessions read the brain again before they write | `inferred` |
| 9 | Clashes gathered in the shared indexes, hardly ever in the notes | `observed` |
| 10 | So small indexes, with one row for each fact, keep a join cheap | `inferred` |
| 11 | Private knowledge needed an explicit yes and a cleaning pass before it reached the public side | `observed` |
| 12 | So pointers are one-way across visibility: the more public brain never names, locates or describes what the private one holds | `inferred` |
| 13 | A reader who had not done the join, with fixed questions asked before and after, found what its authors did not see | `observed` |
| 14 | When the other brain is not at hand, or its owner changes something: a dated copy, or only the pointer? | `open` |
| 15 | How to notice the same fact in both brains, or a pointer to a note that is gone | `open` |
| 16 | How to thin what is already doubled without losing anything | `open` |
| 17 | One side's open tests and follow-ups landed in the other owner's list of things waiting for them. Git merged them cleanly, every link and index check passed and a second reader did not flag it; the person who had ordered the work noticed | `observed` |
| 18 | The cause: one task list, no rule on whose a row is, and release steps telling every author to add their checks there | `observed` |
| 19 | So knowledge follows use, but **a task follows who ordered it**: it stays on that side's own list, with that side's own ids | `inferred` |
| 20 | A task crosses only on explicit request, or as a question for the other owner's opinion, marked with who asks | `inferred` |
| 21 | Delivered work crosses with its change log and notes, without its to-dos; a fault the receiving owner finds is their own row | `inferred` |

Principle 12 limits principle 2: a pointer runs from the more private brain to the more public one. The
other way there is no line until the knowledge has passed the gate and moved to a home that may be named.

Principle 17 also bounds principle 13: a second reader can miss who owns a task.

## 3. What exists already, and the gap

| Existing piece | What it gives peers | Where it stops |
|---|---|---|
| Node store ([contract](../../standalone/synaptic/references/contract.md) §8) | Curated nodes with one owner, readable by others | A peer is a full brain, not a store |
| Read-only mounts | A declared, resolvable view of a store | Meant for stores in the same repository, so a peer brain cannot be mounted |
| [Promotion](../../standalone/synaptic/references/promote.md) | Generality test, confidentiality gate, write at the home first, reduce the origin to a pointer, ledger | Assumes the child inherits the parent by git; one direction |
| [Reach](../concepts/reach.md) | One active brain for each workspace, and the leak rule | Says who is active, not who keeps a fact |
| [Confidentiality levels](confidentiality-levels.md) | Names cross-brain promotion as egress; ambiguous scope denies | Draft, nothing enforced |
| `source:` (contract §1) | A provenance locator on the node at its home | Points back to the origin, not on to a home elsewhere |
| Reading in place, never copying (contract §6) | The precedent for a pointer over a copy | Written for task files |
| `P<n>` / `T<n>` (contract §6) | One sequence for each brain | Not unique across brains, which is principle 5 |

Version 1.8.1 adds `references/multi-folder.md`: work in one brain's tree never goes into another
brain. That settles **capture**. It does not say where a fact useful to both should live.

**Tasks and contract §6.** The work record already fits principle 19: each brain has its own
`tasks/INDEX.md` and its own `P<n>` / `T<n>` sequence. What it lacks is whose a row is. A task row's
`from` holds only `P<n>` or `—`, so it cannot name who ordered it. A proposal row's `from` is free
provenance, so a request that crosses can enter as a **proposal** in the receiving brain, `from` naming
who asks; it becomes a `T<n>` there only if that owner approves. Peers need no new field; one brain
with several owners does (section 5).

**The smallest gap** is an agreement, not a mechanism: a written place for *who keeps which kind of
knowledge* and whose a task is, and a shape for a pointer whose target may be out of reach.

## 4. Options for the gap

**A. A playbook and one homes table.** A short reference file for peers, reusing the promotion steps
that do not depend on git. Each brain keeps a small registry: kind of knowledge, home, when to open
it, date last confirmed; the more public brain lists only kinds it may name. A pointer is a line of
prose with an opaque locator (`<brain-id>:<path>@<commit>`), not a link: a link leaving the repository
breaks in every other checkout, and `check` reports it as an error when that link mode is on.

**B. A third home that both read.** Shared knowledge moves to a node store with a named owner, which
both repositories inherit by git. This is the parent and child design used twice: the promote playbook
already covers it, and nothing new is needed.

**C. Declared peers and a cross-brain check.** A manifest key names the other brain; a tool looks for
doubled facts and dead pointers.

| | Benefit | Cost |
|---|---|---|
| A | No code, no new field; works with files only; can be tried now and dropped freely | Rests on discipline; doubles and dead pointers are found by reading |
| B | One copy with one owner; links can be checked | A third place to own and govern; excess for two readers; its files reach every inheriting repository, so only what the most public peer may hold can live there |
| C | Finds dead pointers without a reader | New key and code; the other brain is often absent, so the answer is often *unknown*; a declared peer can itself leak; the same fact in other words needs judgement, not a match |

**Recommendation: A.** The observed failures were about ownership, stale maps and meaning, and a tool
sees little of those. B is the natural next step for general knowledge once a third reader appears.
C waits until A shows which check would have caught something real.

What A would hold:

1. Agree the homes table, and an id range for each side where files are ever joined (a
   prefix would break the `T<n>` form that `check` requires).
2. Move one item: generality test, confidentiality gate with an explicit yes, write it at its home,
   then reduce the other copy to a pointer.
3. Announce a change of shape in both journals; a session opened before it reads the brain again.
4. After a large join, have a reader who did not do it answer the fixed questions again.
5. Keep each side's tasks on its own list, and have release steps say so. A request that crosses enters
   as a proposal naming who asks.
6. At a join, read the new rows of the task lists by hand: who ordered this? (`inferred`)

Neither side writes in the other's brain without its owner's yes. No typed edge crosses brains: the
vocabulary is frozen, and a target in another repository cannot be resolved.

Guardrail line ([simplicity guardrail](../concepts/simplicity-guardrail.md)): *peer playbook and homes
table · files-first and optional: yes · files-only path intact: yes · schema unchanged: yes.*

## 5. Several owners in one brain

Peers keep two lists. When several people order work in **one** brain, the same rule (a task follows who
ordered it) needs the owner on the row. All of this section is `inferred`: a mode that stays off, and
costs nothing, until use shows a second person.

| Step | Proposal |
|---|---|
| Notice | Someone says a request is another person's, a proposal's `from` names one, or a new git author appears. These are hints, not proof: one person can commit under two names, and an agent commits as whoever runs it |
| Ask once | The agent asks the brain's owner and records the answer, a *no* included, as one `Task owners:` line in `BRAIN.md`. Same pattern as external-owner mode (contract §6): decided on first detection, never inferred per session |
| Turn on | `tasks/INDEX.md` gains an optional `owner` column: **who ordered the task** and may close or drop it, not who carries it out. In a brain others can read, a role or handle, not a personal name |
| Old rows | An empty `owner` reads as unknown. It is never guessed; the owner fills it when the row is next touched |
| Read | "What waits for me" lists that person's rows, then the unknown ones apart, so none is hidden |

Ids stay one sequence for the brain. Two branches can still take the same `T<n>`; `check` reports the
duplicate after the join. It finds columns by name, so an `owner` column already passes today
(tried on a synthetic brain), but nothing reads it yet. Owners are a label, not permissions: who may
change what stays with the autonomy tiers and the repository's access rules.

Guardrail line: *owner column and `Task owners:` line · files-first and optional: yes · files-only path
intact: yes · schema unchanged: yes.*

## 6. What must be seen first, and where it could fit

| Before building | Evidence needed |
|---|---|
| The playbook (A) | The trial pair keeps one home for each kind through several weeks of writing on both sides, with a count of facts found doubled again; a second, unrelated pair needs the same rules |
| An answer to principle 14 | Real cases where the pointer was not enough because the other brain was out of reach, and what a dated copy would have cost |
| A way to thin doubles (16) | One thinning pass with fixed questions before and after, and no answer lost |
| Any check (C) | Dead pointers or doubles that caused a wrong answer, that reading did not catch, and that a tool could have |
| Several owners in one brain (section 5) | One real brain where two people order work: the question is asked once, at the right moment, and the column stays filled without reminders |
| A check on task ownership | That column is kept filled, and misplaced rows still pass the reading by hand; without it a check has nothing to compare |

If the homes table is not kept up during the trial, or most knowledge turns out to need both homes,
the recommendation is wrong and this note should be revised before anything ships.

| Piece | Could fit |
|---|---|
| A | A 1.x minor after the trial; it needs neither mounts nor a schema change |
| B | Possible today with existence-checked links; a mount adds edges when the knowledge is a store |
| Several owners | A later 1.x minor, apart from A; the shared team brain in the ROADMAP would build on it |
| C | Not before search covers mounts, as optional Cortex tooling; no version proposed |

Multi-brain coexistence stays deferred to v2.0. Peers neither need it nor bring it forward.
