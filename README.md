<p align="center">
  <img src="docs/assets/synaptic-hero.svg" alt="Synaptic: one brain, any agent, files you own" width="100%">
</p>

# Synaptic

**A brain for your AI agent. Useful knowledge that survives the chat.**

Synaptic is one skill you install into your agent. It sets up a plain-Markdown brain your agent
reads before working — sensible defaults out of the box, without taking over your existing setup.
Decisions, lessons and playbooks stay in files you own, so a fresh session, a different agent or
another person can pick the work up from them.

> **v1.8.1, usable beta.** The file-based brain works with any agent that can read and write files;
> [here is what has actually been checked](#where-it-has-been-checked). Nothing curates behind your
> back: the agent updates the brain when you ask, and every extra is optional and reported as
> verified or not. [Details](#what-is-automatic-and-what-is-not).
>
> Not a developer? Start with [the guide for managers and product owners](docs/FOR-MANAGERS-AND-POS.md).
> Already have a brain? [Keep it and upgrade safely](UPGRADING.md).

## Quickstart

Synaptic is packaged as one skill: [`synaptic`](standalone/synaptic/SKILL.md).

### 1. Install the skill

**With a terminal** (Claude Code, Codex, Gemini CLI, Cursor, VS Code, Antigravity):

```sh
npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy
```

`--copy` writes real files instead of symlinks (safe on Windows and OneDrive). Add `--no-telemetry`
if you prefer no CLI telemetry.

**No terminal, no Node, or want full SHA-256 release verification?** Paste this into your agent:

```text
Install the Synaptic skill from the latest release at https://github.com/diego-alfadev/synaptic-core/releases/latest
Use the synaptic-<version>.tar.gz asset (not "Source code"), verify SHA256SUMS, keep any existing brain safe, then run Synaptic's init and tell me what works here.
```

### 2. Set up your brain

Open your agent in the project (or a folder for a personal brain) and say *"Set up my Synaptic
brain"* (or run `/synaptic-init`). It asks a few short questions, creates `.synaptic/`, adds one
short pointer block to `AGENTS.md` or `CLAUDE.md` without touching your rules or persona, and offers
an optional 10-minute guided walkthrough.

### 3. Use it

1. Work as usual. When something is worth keeping, run `/synaptic-consolidate` (or ask the agent
   to save it to the brain).
2. Open a fresh session and ask the agent to resume. It starts from `BRAIN.md`.

Four words, kept separate:

- **Brain** — the `.synaptic/` folder of plain Markdown notes your agent reads and updates.
- **Skill** — the single `synaptic` instruction pack ([`standalone/synaptic/SKILL.md`](standalone/synaptic/SKILL.md)) that teaches your agent how to build and maintain a brain.
- **Install** — putting the skill where your agent can see it. This creates no brain and touches no notes.
- **Set up** — running `/synaptic-init` to create `.synaptic/` and link it to `AGENTS.md` or `CLAUDE.md`.

## The problem

- Every new chat starts from zero. You explain the project again, or the agent guesses.
- What you worked out last week lives in a transcript nobody will reread.
- Long instruction files grow until the agent stops following them.
- Switching agent or handing work to a colleague loses the context.

A brain answers with files, not a platform: one short boot file, an index, and small linked notes
the agent opens only when it needs them.

## What is in a brain

```text
.synaptic/
├── BRAIN.md          the one file read at session start
├── knowledge/
│   ├── INDEX.md      map of topic clusters
│   └── {cluster}/    one _index.md per cluster, one note per idea, linked with [[wikilinks]]
├── registries/       lookup tables: repos, resources, glossary
├── references/       source material, kept verbatim in raw/
├── harness/          conventions and guardrails source (deployed only on request)
├── playgrounds/      per-task workspaces, archived on close
├── journal/          _current.md — thin working memory for resume and breadcrumbs
└── templates/        scaffolding for new notes, registries, playbooks and work items
```

`tasks/` and `proposals/` are created on first use.

- **Plain Markdown.** Read it, edit it, diff it and version it with the tools you already use.
- **A knowledge graph you write.** Notes are the nodes and `[[wikilinks]]` are the edges, with an
  optional type from a fixed set of seven (`depends_on`, `supersedes`, `contradicts`...). Your agent
  writes edges when it captures a note, or proposes them for you to confirm; no pipeline extracts
  them behind your back. See [typed edges](docs/concepts/typed-edges.md).
- **Bounded reading.** The agent follows the index to the one or two notes it needs.
- **Any agent.** The brain connects through a short block in `AGENTS.md` or `CLAUDE.md`. Your
  agent's persona and tone stay outside it. [Where it has been checked](#where-it-has-been-checked).
- **Honest reporting.** Setup tells you which capabilities were verified here and which were not.

<p align="center">
  <img src="docs/assets/synaptic-architecture.svg" alt="How an agent reads a brain: boot file, index, then the notes it needs" width="100%">
</p>

## What it looks like in practice

One knowledge note (`.synaptic/knowledge/billing/idempotency-keys.md`):

```markdown
---
description: "Checkout retries reuse a 24-hour idempotency key to prevent duplicate charges"
type: decision
status: active
updated: 2026-11-15
tags:
  - billing
  - payments
depends_on:
  - "[[payment-gateway-contract]]"
---

# Checkout idempotency keys

POST /checkout accepts an `Idempotency-Key` header cached for 24 hours. Retries with the same
key return the original charge status instead of billing the customer twice.
```

What setup adds to your `AGENTS.md` (your own rules and persona stay outside the markers):

```markdown
# My existing project rules
- Keep responses concise and run unit tests before committing.

<!-- BEGIN:SYNAPTIC -->
## Synaptic Brain
This project has a Synaptic brain at `.synaptic/`. Before working: read `.synaptic/BRAIN.md`
and follow its capture contract (files are authoritative over any agent-native memory).
Commands (synaptic skill): /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover · routine: /synaptic-upgrade
<!-- END:SYNAPTIC -->
```

### Common use cases

- **Software project across sessions:** keep architecture decisions, deployment steps and gotchas
  outside chat history so every new session starts informed.
- **Personal cross-project brain:** wire one global brain at user level so patterns learned across
  projects travel with you without leaking into client repositories.
- **Research and synthesis:** ingest papers, interviews or notes with `/synaptic-ingest`, link
  contradicting findings with `contradicts:` edges, and keep sources traceable.
- **Team handover (no developer setup needed):** capture who owns what, key decisions and open
  threads, then generate a day-1 brief with `/synaptic-handover`. See
  [the guide for managers and POs](docs/FOR-MANAGERS-AND-POS.md).

## What is automatic and what is not

Curation happens when you ask for it. Anything automatic is optional and is reported separately,
with what was actually observed.

| Behaviour | Executor | Trigger and evidence |
|---|---|---|
| Resume retained work | Agent reads source files | Request or verified host entry; fresh-session resume drill |
| Record activity | Capture script | An enabled, genuinely fired native hook; persisted event evidence |
| Search, read and inspect | Optional Node CLI | Explicit invocation; result checked against current files |
| Expose read-only tools | Optional MCP server | Registered host connection; actual discovery and tool call |
| Curate useful knowledge | Agent | Explicit request, or a separately verified event-driven workflow; saved source-linked result |

**MCP is optional.** With no MCP, use files and skills. A configured file or an instruction to
remember is not proof of automation. Setup shows each capability as **verified as of a time**,
**not enabled**, **needs checking**, **unavailable here** or **failed/pending**.
[How it works](HOW-IT-WORKS.md) walks through this with an example.

Good to know:

- Model judgment is fallible. Keep provenance, bounded changes and a recoverable history.
- The graph is authored, not extracted. In CORE the agent navigates it by following links (no graph
  database); the optional `tools/graph.js --neighbours` CLI adds depth-1 directed lookups.
- No model-quality or cost advantage has been measured by the offline benchmark pilot.
- Stable is gated on the VS Code pilot and a demonstrated bounded automatic-curation profile.
  See the [release notes](RELEASE-NOTES.md).

## Where it has been checked

Any agent that reads `AGENTS.md` or `CLAUDE.md` and can read and write files can use a brain. This
is the evidence so far, host by host. "Documented" means built from the host's official
documentation without a live run.

| Host | Brain loading and resume | Capture hooks (optional) | Evidence |
|---|---|---|---|
| Claude Code | Probed live (2.1.327) | Expected on `Stop` and `SessionStart`; a recorded live run is pending | [Release notes](RELEASE-NOTES.md), [capture hooks](standalone/synaptic/references/capture-hooks.md) |
| Codex | Documented, not probed live | Unverified; the curation adapter is in preparation | [Codex curation](docs/integrations/codex-curation.md) |
| OpenCode | Documented, not probed live | Unverified | — |
| VS Code (Copilot) | Prepared and tested on synthetic projects; the live pilot gates the stable release | Unverified | [VS Code setup](docs/integrations/vscode.md) |
| Cursor | Documented, not probed live | Unverified | — |
| Other agents | Expected to work through `AGENTS.md`; unverified | Unverified | — |

Setup on your machine reports what it actually verified there. A verified host integration is a
welcome contribution: [the acceptance protocol](docs/integrations/ACCEPTANCE.md) says what to record.

## One brain or one per project?

Either. A brain is always the same folder; what changes is where you connect it.

| You want | Connect the brain in | It is active |
|---|---|---|
| **A global brain** | your user-level `AGENTS.md` / `CLAUDE.md` | in every session, across all your projects |
| **A workspace brain** | the `AGENTS.md` at the root of a group of projects | across that group |
| **A project brain** | that project's `AGENTS.md` | only in that project |

You do not need a brain in every folder. If you are unsure, start with one global brain: knowledge
that spans projects stays in one place, and you can review it in one place. Use a project brain
when the knowledge belongs to that repository and should ship with it for the whole team.

In multi-folder sessions (v1.8.1), each brain serves only its own folder tree; a user-global brain
covers paths with no enclosing project brain, and capture outside the session's primary folder is
manual. One rule: a private brain that holds knowledge from several clients or projects must never
be committed or synced into someone else's repository. [Brain reach](docs/concepts/reach.md)
explains the model.

## Daily use

Synaptic is one skill with six main verbs. On hosts that support per-command menus (Claude Code and
VS Code Local), setup can optionally generate `/` command stubs; on every other host (Codex, Gemini
CLI, Cursor, Antigravity, plain chat), invoke the skill or ask in plain words.

| Command | Purpose |
|---|---|
| `/synaptic-init` | Initialise or wire an existing brain |
| `/synaptic-consolidate` | Turn captured work into linked knowledge |
| `/synaptic-ingest` | Distil an existing source |
| `/synaptic-audit` | Diagnose structural problems |
| `/synaptic-maintain` | Review and treat maintenance findings |
| `/synaptic-handover` | Explain recorded work from its sources |

Routine and diagnostic helpers: `/synaptic-upgrade` updates the engine or guides a pre-v1 migration;
`synaptic ping` is an optional zero-tool check that returns only a loaded nonce.

## How it compares

Synaptic sits next to other tools more often than it replaces them.

| Approach | What it is good at | Where Synaptic differs |
|---|---|---|
| One long `AGENTS.md` / `CLAUDE.md` | Rules the agent must always follow | Knowledge lives in small notes loaded on demand, not in every prompt |
| Session memory stores, such as Engram | Recalling what happened in past sessions | Curated, human-readable files you review and version |
| Memory layers, such as mem0 | Extracting facts from conversations automatically and finding them by semantic search, per user or agent | You decide what is kept, and it stays as notes you read and edit, not records in a vector store |
| Stateful agent platforms, such as Letta | Agents whose state lives in a Letta server and who edit their own memory blocks through tools | Works inside the agent you already use; no server to run, the brain is a folder in your repository |
| Vector search over documents (RAG) | Finding passages in large, uncurated corpora | A small curated set the agent navigates by index, with no embeddings to maintain |
| Planning frameworks, such as GSD | Planning and executing work | Keeps what the work taught you; the two complement each other |

For the deeper trade-offs, see [RAG vs wiki vs brain](docs/concepts/rag-vs-wiki-vs-brain.md) and
[where the data goes](docs/concepts/local-vs-remote-boundary.md).

## Standing on shoulders

- **[Karpathy's LLM-wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)** is the
  origin of the pattern: compile what you learn into a curated wiki the model reads.
- **[Engram](https://github.com/Gentleman-Programming/engram)** inspired the rule that files are the
  source of truth and anything else is a cache. Synaptic runs well alongside it.
- **[gentle-ai](https://github.com/Gentleman-Programming/gentle-ai)** shaped how Synaptic wires into
  an agent setup without taking it over.

The full list is in [credits and related work](docs/CREDITS.md).

## Optional local tools

[Cortex](docs/concepts/cortex-local.md) provides a CLI and a read-only stdio MCP server for
current-file reads, lexical search and structural status. It uses Node; its disposable index needs
no model API.

The optional [Codex automatic-curation adapter](docs/integrations/codex-curation.md) is under
preparation. It is separate from using a brain in Codex, which works like any other host (see
[where it has been checked](#where-it-has-been-checked)); the adapter only adds event-driven
curation. Its native-event acceptance must pass before support is claimed. It curates selected
saved sources into drafts; unsaved chat facts and wiki promotion are separate work.

## Advanced and custom setups

- **Coexisting with your own harness:** keep only the short `BEGIN:SYNAPTIC` block in `AGENTS.md` /
  `CLAUDE.md`, decline `BEGIN:SYNAPTIC-RULES`, hooks and `/` menus during setup, and tell init if
  another tool already owns task files (`Task files: owned by <harness> at <path>`).
- **Strict release verification (no Node or full SHA-256 receipt):** follow the source-pinned
  tarball procedure in [UPGRADING.md](UPGRADING.md) and
  [standalone/synaptic/references/package-install.md](standalone/synaptic/references/package-install.md).
  Note that `npx skills` tracks integrity via `skills-lock.json` and does not include the release
  tarball's generated `SOURCE.json`.
- **Adopt existing docs as a node store (`synaptic: store`):** lint a shared docs folder in place
  with `node tools/check.js <folder>` without creating a `BRAIN.md` or wiring a bridge. See
  [standalone/synaptic/references/init.md](standalone/synaptic/references/init.md).
- **Optional capture hook recipes:** see
  [recipes/session-end-consolidate.md](recipes/session-end-consolidate.md) for host-run shell and
  PowerShell capture scripts.

### Pin a release for checks in CI

A repository that lints its brain or node store in its own CI can pin one exact engine. Releases are
immutable and attach `synaptic-X.Y.Z.tar.gz` and `SHA256SUMS`. Record the version and the tarball's
SHA-256 once (from `SHA256SUMS` on the release page), then on every run download, verify against
the recorded value, extract and check. Node 18 or later is enough; nothing is installed.

```sh
VERSION=1.8.1
SHA256=<recorded sha256 of synaptic-1.8.1.tar.gz>
gh release download "v$VERSION" -R diego-alfadev/synaptic-core -p "synaptic-$VERSION.tar.gz" -p SHA256SUMS
echo "$SHA256  synaptic-$VERSION.tar.gz" | shasum -a 256 -c -   # Linux: sha256sum -c -
tar -xzf "synaptic-$VERSION.tar.gz"
node "synaptic-$VERSION/tools/check.js" path/to/.synaptic          # or a node store's folder
```

Without `gh`, fetch the same two assets from the release URL
(`https://github.com/diego-alfadev/synaptic-core/releases/download/v1.8.1/…`). Check the recorded
digest, not only the downloaded `SHA256SUMS`: that file proves consistency, not which release you chose.

## Learn more

- [How it works](HOW-IT-WORKS.md) and the [operating model and release gates](docs/OPERATING-MODEL.md)
- [Concept map](docs/concepts/_index.md), [navigation and planes](docs/concepts/navigation-and-planes.md), [work items](docs/concepts/work-items.md), and [brain reach](docs/concepts/reach.md)
- [For managers and POs](docs/FOR-MANAGERS-AND-POS.md) and [VS Code setup](docs/integrations/vscode.md)
- [Executable checks and evidence limits](tests/README.md) and [owner release handoff](docs/RELEASING.md)
- [Changelog](CHANGELOG.md), [release notes](RELEASE-NOTES.md), and [roadmap](ROADMAP.md)

MIT licensed. Bug reports, examples and verified host integrations are welcome.
