# Getting Started

Go from zero to a working, plain-Markdown AI brain in about 15 minutes — sensible defaults out of the box, without taking over your existing agent rules or persona.

<p align="center">
  <img src="../assets/synaptic-lifecycle.svg" alt="Five-step Synaptic lifecycle: install one skill, set up the brain, work normally, consolidate on request, resume and share" width="100%">
</p>

## Four words to keep separate

| Word | Meaning |
|---|---|
| **Brain** | The `.synaptic/` (or `~/.synaptic/`) folder of plain Markdown notes your agent reads and updates. |
| **Skill** | The single `synaptic` instruction pack ([`standalone/synaptic/SKILL.md`](../../standalone/synaptic/SKILL.md)) that teaches your agent how to build and maintain a brain. |
| **Install** | Putting the `synaptic` skill where your agent can discover it. This creates no brain and touches no notes. |
| **Set up** | Running `/synaptic-init` (or asking *"Set up my Synaptic brain"*) to create the brain folder and link it to `AGENTS.md` or `CLAUDE.md`. |

> **Engine vs brain schema:** the skill's release version (**`v1.8.1`**) is separate from the brain
> file format (schema **`1.0`**). Upgrading the skill never rewrites your notes.

## Step 1 — Install the skill (once)

**With a terminal** (Claude Code, Codex, Gemini CLI, Cursor, VS Code, Antigravity):

```sh
npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy
```

- `--copy` writes real files instead of symlinks (safe on Windows and OneDrive for the **skill** folder; keep any **private multi-client brain** out of cloud-synced or shared repos).
- Add `--no-telemetry` if you prefer no CLI telemetry.
- Re-running the same command pins the skill and records the resolved hash in `skills-lock.json`; it does not touch `.synaptic/`.
- Optional CLI tools (`tools/check.js`, `tools/graph.js`, `tools/cortex.js`) ship in the repository and release tarball, **not** inside `npx skills add`.
- **Cursor note:** `npx skills add` installs the skill files; wiring a Cursor rule file requires pasting a short manual snippet ([Advanced Setup](advanced.md#coexisting-with-your-own-harness)).

**Without Node, or if you want strict SHA-256 release verification**, paste this into your agent:

```text
Install the Synaptic skill from the latest release at https://github.com/diego-alfadev/synaptic-core/releases/latest
Use the synaptic-<version>.tar.gz asset (not "Source code"), verify SHA256SUMS, keep any existing brain safe, then run Synaptic's init and tell me what works here.
```

For full tarball staging and `--verify-skill` receipts, see [Advanced Setup](advanced.md#strict-release-verification-tarball-and-sha-256).

## Step 2 — Set up your brain (once per brain)

Open your agent in your project folder (or a home/workspace folder for a personal cross-project brain) and say:

> *"Set up my Synaptic brain"* (or run `/synaptic-init`)

Setup asks a few short questions, one or two at a time:

1. **Scope & reach:** a **project brain** (`.synaptic/` inside one repo), one **personal global brain** (`~/.synaptic/` across several folders — see [`multi-folder.md`](../../standalone/synaptic/references/multi-folder.md) for host loading limits), or a multi-folder workspace.
2. **Coverage & role:** a 2–4 line context capsule stored in `BRAIN.md` (not persona or tone).
3. **Capture policy:** `selective`, `balanced` (default), or `capture-all`. You can change this one word later.
4. **Main topic clusters:** seeds `knowledge/INDEX.md` and your first `{cluster}/_index.md`.
5. **Working conventions & guardrails (optional):** stored in `harness/` as a deployable source; only written outside the brain if you approve the diff.

Setup then:

- creates `.synaptic/` (or `~/.synaptic/`) from bundled templates,
- adds one short `<!-- BEGIN:SYNAPTIC -->` pointer block to `AGENTS.md` or `CLAUDE.md` without altering your own rules or persona,
- reports each capability honestly (`verified`, `not enabled`, `needs checking`, `unavailable here`, or `failed/pending`), and
- offers an optional **10-minute guided walkthrough** (captures one thing you own → retrieves it back → builds a starter handover brief).

> **Already have your own harness (`AGENTS.md`, Engram, GSD, ODD)?** Keep only the short `<!-- BEGIN:SYNAPTIC -->` pointer block. Decline **`BEGIN:SYNAPTIC-RULES`** (an optional auto-generated copy of `.synaptic/harness/conventions.md` and `guardrails.md`), optional hooks, and `/` command stubs during setup. See [Coexisting with your own harness](advanced.md#coexisting-with-your-own-harness).

## Step 3 — Complete your first loop

1. **Work normally.** Your agent boots from `BRAIN.md` and appends short journal breadcrumbs during meaningful turns (best-effort instruction; optional shell hooks add a mechanical activity marker where supported).
2. **Consolidate when something is worth keeping.** Run `/synaptic-consolidate` (or ask *"save that decision to the brain"*). The agent writes or updates an atomic note, links related pages with `[[wikilinks]]`, and registers it in the cluster `_index.md`.
3. **Or distil an existing document.** Run `/synaptic-ingest path/to/doc.md` (or point it at a notes/task folder) to extract durable conclusions into a linked note and store large verbatim text sources in `references/raw/`.
4. **Cold resume in a fresh chat.** Open a new session and ask *"resume where we left off"* or a question about what you just saved. The agent reads `BRAIN.md` → `knowledge/INDEX.md` → `{cluster}/_index.md` → the note, and cites the file path.

## Daily commands (6 core commands)

On hosts that support per-command menus (Claude Code and VS Code Local), setup can optionally generate `/` stubs. On every other host (Codex, Gemini CLI, Cursor, Antigravity, plain chat), invoke the `synaptic` skill or ask in plain words.

| Command | Plain-language alternative | Purpose |
|---|---|---|
| `/synaptic-init` | *"Set up my Synaptic brain"* | Initialise or wire an existing brain |
| `/synaptic-consolidate` | *"Save what we learned to the brain"* | Turn captured work into linked atomic notes |
| `/synaptic-ingest` | *"Distil this document into the brain"* | Extract durable knowledge from an existing source |
| `/synaptic-audit` | *"Audit my brain structure"* | Diagnose broken links, orphans, or frontmatter issues |
| `/synaptic-maintain` | *"Review maintenance findings"* | Treat audit findings, stale notes, or pruning |
| `/synaptic-handover` | *"Write a day-1 handover brief"* | Build an extractive brief strictly from recorded files |

Routine helpers: `/synaptic-upgrade` updates the engine (or guides a pre-v1 migration); `synaptic ping` is a zero-tool check that returns only a loaded nonce.

## First-session checklist

- [ ] `synaptic` skill is installed where your agent discovers it (or linked by absolute path in your bridge).
- [ ] `.synaptic/BRAIN.md` exists with a short Context Capsule and `schema_version: 1.0`.
- [ ] Your existing rules and persona stay outside `<!-- BEGIN:SYNAPTIC -->` in `AGENTS.md` or `CLAUDE.md`.
- [ ] You ran one `/synaptic-consolidate` and saw a new or updated note registered in its `_index.md`.
- [ ] A fresh session answered from that file (proving cold resume works in your host).

## Next step

- See how real files look: [Worked Examples](examples.md)
- Pick a workflow that fits your work: [Use Cases](use-cases.md)
- Need CI pinning, strict SHA-256 verification, node stores, or local Cortex? [Advanced Setup](advanced.md)
- Back to [Docs Home](../README.md) · [Synaptic README](../../README.md)
