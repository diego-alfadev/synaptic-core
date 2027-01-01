<p align="center">
  <img src="docs/assets/synaptic-hero.svg" alt="Synaptic: one brain, any agent, files you own" width="100%">
</p>

<p align="center">
  <a href="docs/README.md">Docs</a> ·
  <a href="#quickstart">Quickstart</a> ·
  <a href="docs/guides/use-cases.md">Use cases</a> ·
  <a href="docs/guides/examples.md">Examples</a> ·
  <a href="UPGRADING.md">Upgrading</a> ·
  <a href="docs/FOR-MANAGERS-AND-POS.md">Non-coders</a>
</p>

# Synaptic

**A brain for your AI agent. Useful knowledge that survives the chat.**

Synaptic is one skill you install into your agent. It builds and maintains a plain-Markdown brain
(`.synaptic/` or `~/.synaptic/`) your agent reads before working — keeping your existing rules,
persona, and harness intact.

> **v1.8.1 beta** · Plain Markdown, explicit curation, zero background daemons ([checked hosts](#where-it-has-been-checked) · [automation limits](#what-is-automatic-and-what-is-not)).
> Not a developer? Start with [the guide for managers and POs](docs/FOR-MANAGERS-AND-POS.md). Already have a brain? [Upgrade safely](UPGRADING.md).

## Quickstart

Synaptic is packaged as one skill: [`synaptic`](standalone/synaptic/SKILL.md).

**With a terminal** (Claude Code, Codex, Gemini CLI, Cursor, VS Code, Antigravity):

```sh
npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy
```

`--copy` writes real files instead of symlinks (safe on Windows and OneDrive for the skill folder).
Add `--no-telemetry` to disable CLI telemetry.

**No terminal, no Node, or want full SHA-256 verification?** Paste this into your agent:

```text
Install the Synaptic skill from the latest release at https://github.com/diego-alfadev/synaptic-core/releases/latest
Use the synaptic-<version>.tar.gz asset (not "Source code"), verify SHA256SUMS, keep any existing brain safe, then run Synaptic's init and tell me what works here.
```

**Set up & use:**

1. Say *"Set up my Synaptic brain"* (or run `/synaptic-init`). Pick a **project brain**
   (`.synaptic/`) or one **personal global brain** (`~/.synaptic/`); it sits cleanly beside existing
   `AGENTS.md`/`CLAUDE.md`, Engram, or GSD rules (L1-only).
2. Work normally. Save durable lessons with `/synaptic-consolidate` (or ask in plain words).
3. Open a fresh chat and ask to resume: your agent boots cold from `BRAIN.md`.

Plain language works on every host (`/` menus are optional on Claude Code and VS Code Local; Cursor
uses a short manual rule snippet in [Advanced Setup](docs/guides/advanced.md#coexisting-with-your-own-harness)).
Four words: **Brain** = the Markdown folder · **Skill** = the single `synaptic` instruction pack ·
**Install** = putting the skill where your agent sees it (creates no brain) · **Set up** = creating
and wiring the brain. Full walkthrough & 6 core commands (+ `/synaptic-upgrade`):
[Getting Started](docs/guides/getting-started.md).

## See it in action

*Tuesday in Claude Code:* you fix duplicate-charge retries and ask the agent to save the decision.
*Next Monday in a fresh chat or another agent:* one question lands straight on
`idempotency-keys.md` in four hops — no re-briefing, no transcript digging.

```markdown
---
description: "Checkout retries reuse a 24-hour idempotency key to prevent duplicate charges"
type: decision
status: active
updated: "2026-11-15"
source: "session 2026-11-15 · T12/L8"
confidence: high
depends_on:
  - "[[payment-gateway-contract]]"
---

# Checkout idempotency keys

`POST /checkout` caches `Idempotency-Key` for 24 hours so retries return the original charge status
instead of billing twice.
```

See the `AGENTS.md` bridge, a personal `~/.synaptic/` setup, a compliance note with `contradicts:`
and `## bias-check`, and a full `/synaptic-handover` brief in [Worked Examples](docs/guides/examples.md).

## How it works

<p align="center">
  <img src="docs/assets/synaptic-architecture.svg" alt="Bounded 3-to-4-hop navigation from BRAIN.md to atomic notes, on-demand folders, and what stays outside the brain" width="100%">
</p>

- **Plain Markdown, zero lock-in.** Read, diff, edit, and version your brain with Git and any editor.
- **Bounded 3–4 hop reading.** `BRAIN.md` → `knowledge/INDEX.md` → `{cluster}/_index.md` → only the
  1–2 atomic notes needed. Depth stays flat as the brain grows.
- **Authored knowledge graph.** Notes link with `[[wikilinks]]` and optional typed edges
  (`depends_on`, `supersedes`, `contradicts`…); nothing extracts links behind your back.
- **Any agent, your harness intact.** Keep your `CLAUDE.md` rules, GSD tasks, and Engram recall.
  Synaptic stores only the curated, git-diffable knowledge you don't want bloating every prompt.

## What people use it for

<p align="center">
  <img src="docs/assets/synaptic-use-cases.svg" alt="Four Synaptic workflows: software projects, personal cross-project brain, research and synthesis, and team onboarding and handover" width="100%">
</p>

Use one folder as a **project brain** (committed with the repo), a **personal global brain**
(`~/.synaptic/` — never commit a multi-client brain into someone else's repo), a **research &
audit graph** (`contradicts:`, `source:`, `bias-check`), or a **non-coder handover folder**.
In multi-folder sessions (`v1.8.1`), each brain serves only its own tree. See all six shipped
workflows in [Use Cases](docs/guides/use-cases.md), [brain reach](docs/concepts/reach.md), and the
[guide for managers and POs](docs/FOR-MANAGERS-AND-POS.md).

## How it compares

Synaptic usually sits next to other tools rather than replacing them.

| Approach | What it is good at | Where Synaptic differs |
|---|---|---|
| One long `AGENTS.md` / `CLAUDE.md` | Rules the agent must always follow | Knowledge lives in small notes loaded on demand, not in every prompt |
| Session memory (e.g. Engram) | Recalling what happened in past sessions | Curated, human-readable files you review and version; pairs cleanly with Engram |
| Planning frameworks (e.g. GSD) | Planning and executing work | Keeps what the work taught you; they complement each other |
| Obsidian / plain wikis | Human browsing and freeform links | Adds a strict 1-file boot contract, frozen 7 typed edges, and handover/audit flows (files still open in Obsidian) |
| NotebookLM | Instant cited Q&A over uploaded PDFs | Local, git-diffable files you own with `contradicts:` / `supersedes:` history and no lock-in |
| Memory layers (e.g. mem0) | Auto-extracting facts with semantic search | You choose what is kept; editable notes, not vector records |
| Stateful platforms (e.g. Letta) | Server-hosted agent memory blocks | Runs inside the agent you already use; no server to host |
| Vector search (RAG) | Searching large, uncurated corpora | Small curated set navigated by index; no embeddings to maintain |

Deeper trade-offs: [RAG vs wiki vs brain](docs/concepts/rag-vs-wiki-vs-brain.md) ·
[where the data goes](docs/concepts/local-vs-remote-boundary.md).

## What is automatic and what is not

Curation happens when you ask. Every optional extra is reported separately as verified or off.

| Behaviour | Executor | Trigger and evidence |
|---|---|---|
| Resume retained work | Agent reads source files | Request or verified host entry; fresh-session resume drill |
| Record activity | Capture script | Enabled, genuinely fired native hook; persisted event evidence |
| Search, read and inspect | Optional Node CLI | Explicit invocation; result checked against current files |
| Expose read-only tools | Optional MCP server | Registered host connection; actual discovery and tool call |
| Curate useful knowledge | Agent | Explicit request, or a verified event-driven workflow; saved source-linked result |

**MCP is optional.** Setup labels each capability as *verified as of a time*, *not enabled*,
*needs checking*, *unavailable here*, or *failed/pending*. Model judgment is fallible, the graph is
authored (not extracted), and the offline benchmark pilot has not measured a quality or cost gain.
Stable is gated on the VS Code pilot and a verified automatic-curation profile
([release notes](RELEASE-NOTES.md)).

## Where it has been checked

| Host | Brain loading and resume | Capture hooks (optional) | Evidence |
|---|---|---|---|
| Claude Code | Probed live (2.1.327) | Expected on `Stop` and `SessionStart`; live run pending | [Release notes](RELEASE-NOTES.md), [hooks](standalone/synaptic/references/capture-hooks.md) |
| Codex | Documented, not probed live | Unverified; curation adapter in preparation | [Codex curation](docs/integrations/codex-curation.md) |
| OpenCode | Documented, not probed live | Unverified | — |
| VS Code (Copilot) | Tested on synthetic projects; live pilot gates stable | Unverified | [VS Code setup](docs/integrations/vscode.md) |
| Cursor | Documented, not probed live | Unverified | — |
| Other agents | Expected via `AGENTS.md`; unverified | Unverified | — |

Checked another host? Record it with [the acceptance protocol](docs/integrations/ACCEPTANCE.md).

## Explore the docs

| Section | Links |
|---|---|
| **Start & upgrade** | [Docs home](docs/README.md) · [Getting Started](docs/guides/getting-started.md) · [How it works](HOW-IT-WORKS.md) · [Upgrading](UPGRADING.md) |
| **Use cases & proof** | [Use Cases](docs/guides/use-cases.md) · [Worked Examples](docs/guides/examples.md) · [Managers & POs](docs/FOR-MANAGERS-AND-POS.md) · [Pitch](PITCH.md) |
| **Deep dives** | [Concept map](docs/concepts/_index.md) · [Operating model](docs/OPERATING-MODEL.md) · [Local Cortex](docs/concepts/cortex-local.md) |
| **Advanced setups** | [Advanced Setup](docs/guides/advanced.md) — L1-only harness, SHA-256 tarball, CI pinning, node stores, MCP & hooks |
| **Project** | [Changelog](CHANGELOG.md) · [Release notes](RELEASE-NOTES.md) · [Roadmap](ROADMAP.md) · [Credits](docs/CREDITS.md) · [Checks](tests/README.md) |

Standing on [Karpathy's LLM-wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f),
[Engram](https://github.com/Gentleman-Programming/engram), and
[gentle-ai](https://github.com/Gentleman-Programming/gentle-ai). MIT licensed — bug reports,
examples, and verified host integrations are welcome.
