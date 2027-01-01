# Use Cases

Synaptic uses one plain-Markdown brain format for very different kinds of work. Every workflow below runs on shipped **`v1.8.1`** features today — no server, no vector database, no hidden background daemon.

<p align="center">
  <img src="../assets/synaptic-use-cases.svg" alt="Four Synaptic workflows: software projects, personal cross-project brain, research and synthesis, and team onboarding and handover" width="100%">
</p>

*The visual highlights the four core workflows. Sections 3 and 6 below add harness coexistence and linting existing doc folders in place.*

## 1. Software projects across sessions and agent switches

- **Who it is for:** developers tired of re-briefing a new chat or losing architecture decisions inside old transcripts.
- **Setup:** project brain at `.synaptic/`, wired in the repository's `AGENTS.md` or `CLAUDE.md`.
- **Example (`acme-checkout`):** After tracking down a duplicate-charge bug, you run `/synaptic-consolidate`. The agent writes `.synaptic/knowledge/billing/idempotency-keys.md` (`type: decision`, `status: active`, `depends_on: ["[[payment-gateway-contract]]"]`) and adds one routing line to `billing/_index.md`. Next week, in a fresh chat — or a different coding agent — asking *"how do checkout retries avoid double billing?"* lands on that file in four hops.
- **Honest limit:** nothing curates silently in the background. You trigger `/synaptic-consolidate` (or ask the agent to save it).

## 2. Personal cross-project brain

- **Who it is for:** engineers, consultants, and builders working across several repositories who want lessons to travel with them.
- **Setup:** one user-global brain (for example `~/.synaptic/`) connected via a user-level `AGENTS.md` or `CLAUDE.md` bridge.
- **Example:** You solve a flaky container health-check pattern in one service and save it to your global brain. Two months later, in a completely different repo, your agent boots from your global `BRAIN.md`, spots the pattern via `knowledge/INDEX.md`, and avoids repeating the mistake.
- **Multi-folder rule (`v1.8.1`):** when a session opens several folders, each brain serves only its own folder tree; a user-global brain covers folders without an enclosing project brain, and capture outside the session's primary folder stays manual. See [`multi-folder.md`](../../standalone/synaptic/references/multi-folder.md) for host-specific loading limits.
- **Nesting note:** placing a second project brain inside a folder already covered by a global brain triggers an advisory warning during init (full multi-brain arbitration is deferred past `v1.8.1`).
- **Confidentiality & client hygiene:** a personal brain spanning multiple clients or projects must **never** be committed or synced into someone else's repository (including OneDrive/shared folders). Generalize lessons and strip client names, endpoints, and credentials before saving — Synaptic blocks repo/sync leaks, not what an agent sends inside another repo's cloud LLM session. See [Brain reach](../concepts/reach.md).

## 3. Coexisting with your own harness

- **Who it is for:** teams who already maintain custom `AGENTS.md` / `CLAUDE.md` instructions, persona prompts, Engram, GSD, or ODD task files.
- **Setup:** L1-only bridge (`<!-- BEGIN:SYNAPTIC -->`). Decline `BEGIN:SYNAPTIC-RULES`, optional hooks, and `/` command stubs during init.
- **Example:** Your repo already tracks work in `odd/tasks/<feature>.md` and keeps session recall in Engram. You tell init `Task files: owned by ODD at odd/tasks/`. Synaptic leaves your rules, persona, and task files untouched — it only stores durable, human-reviewed knowledge notes and reads external task files in place. After 1.8.1 you can also [attach Engram](advanced.md#coexisting-with-your-own-harness), so the journal holds only a short handoff and consolidation also reads Engram.
- **Honest limit:** if two instruction layers give conflicting rules, resolve that in your outer harness. Synaptic never overrides your persona or edits text outside its marker block. See [Advanced Setup](advanced.md#coexisting-with-your-own-harness).

## 4. Research, audits, and synthesis

- **Who it is for:** analysts, architects, and researchers who need traceable claims, explicit contradictions, and reviewable history.
- **Setup:** project or domain brain with `selective` or `balanced` capture; optional `source:`, `confidence:`, `true_since:`, `learned_on:`, and `## bias-check`.
- **Example (`northwind-ops`):** You drop vendor specs, memos, or Markdown/text exports into `references/raw/` (convert binary PDFs to `.md` or `.txt` first if your agent cannot read PDFs directly) and run `/synaptic-ingest`. Atomic notes record the retention rules with `source:` locators and `confidence: medium`. When a newer legal memo disagrees, you link the new note with `contradicts: ["[[legacy-retention-note]]"]` and record the open question under `## bias-check`. Nothing is silently overwritten.
- **Track drift & query conflicts:** run `/synaptic-maintain synthesize` to capture cross-source patterns and how a decision evolved across quarters (`supersedes:` + bi-temporal dates). When Node 18+ and the repo/tarball `tools/` are available, query depth-1 links deterministically:
  ```sh
  node tools/graph.js .synaptic --neighbours eu-retention-window --type contradicts --direction both
  ```
- **Honest limit:** edges are authored by you or proposed by the agent for confirmation — there is no automatic extraction pipeline, built-in PDF parser, or semantic embedding index in CORE. See [Epistemic honesty](../concepts/epistemic-honesty.md) and [Typed edges](../concepts/typed-edges.md).

## 5. Team onboarding and leave handover

- **Who it is for:** delivery managers, product owners, and teams where key context lives in one person's head.
- **Setup:** shared repository brain, or simply a `.synaptic/` folder shared with a plain chat assistant — no developer setup required.
- **Example:** Before going on leave, the release lead saves ownership notes and binding decisions. Running `/synaptic-handover` produces an extractive, five-section day-1 brief (`Project summary`, `Owns`, `Key decisions`, `Where things live / where-to-look`, `Open threads`) linking every claim back to its source file, flagging stale notes (`⚠ stale`), and keeping parked-but-binding decisions visible.
- **Honest limit:** on a plain chat path, capture and lookup are manual — you ask the assistant to read and write files. See [For Managers and POs](../FOR-MANAGERS-AND-POS.md).

## 6. Linting existing docs in place (node stores)

- **Who it is for:** handbook, ADR, or shared-docs maintainers who want frontmatter, broken-link, and MOC checks without turning their folder into a bootable agent brain.
- **Setup:** add `synaptic: store` to the folder's `INDEX.md`, add standard frontmatter to each doc, and run `node <synaptic>/tools/check.js <folder>` in local checks or CI.
- **Example:** A platform team keeps `handbook/` in Git using standard Markdown links (`links: markdown`). Pinning `v1.8.1` in CI validates every page, flags orphans and duplicates, and enforces optional `evidence` floors — without adding a `BRAIN.md` or wiring any agent bridge.
- **Honest limit:** the `tools/` CLI ships with the repository and release tarball, not inside the `npx skills` bundle. See [Advanced Setup](advanced.md#adopt-existing-docs-as-a-node-store).

---

## Which setup should I start with?

| If your goal is… | Recommended reach | Starting `capture_policy` | Extra tools needed? |
|---|---|---|---|
| One coding repo or product | Project brain (`.synaptic/` in repo) | `balanced` | None |
| Personal notes across many repos | User-global brain (`~/.synaptic/`) | `balanced` | None |
| Already use your own harness / memory | Project or global, L1-only bridge | `selective` | None |
| Audits, research, or compliance | Project brain + provenance fields | `selective` | None |
| Manager / PO handover | Shared `.synaptic/` folder | `balanced` | None (plain chat works) |
| Lint an existing docs folder in CI | Node store (`synaptic: store`) | N/A (not a brain) | Node 18+ + pinned tarball |

---

## Next step

- Inspect actual files for an invented brain: [Worked Examples](examples.md)
- Ready to install? [Getting Started](getting-started.md)
- Back to [Docs Home](../README.md) · [Synaptic README](../../README.md)
