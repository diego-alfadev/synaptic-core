# Getting Started

Go from zero to a working, plain-Markdown AI brain in about 15 minutes — sensible defaults out of the box, without taking over your existing agent rules or persona.

<p align="center">
  <img src="../assets/synaptic-lifecycle.svg" alt="Five-step Synaptic lifecycle: install one skill, set up the brain, work normally, consolidate on request, resume and share" width="100%">
</p>

## Five words to keep separate

| Word | Meaning |
|---|---|
| **Brain** | The `.synaptic/` folder of plain Markdown notes your agent reads and updates. |
| **Skill** | The single `synaptic` instruction pack ([`standalone/synaptic/SKILL.md`](../../standalone/synaptic/SKILL.md)) that teaches your agent how to build and maintain a brain. |
| **Engine** | The versioned release of the skill (currently **`v1.8.1`**), separate from the brain file format (schema **`1.0`**). |
| **Install** | Putting the `synaptic` skill where your agent can discover it. This creates no brain and touches no notes. |
| **Set up** | Running `/synaptic-init` to create `.synaptic/` and link it to `AGENTS.md` or `CLAUDE.md`. |

## Step 1 — Install the skill (once)

**With a terminal** (Claude Code, Codex, Gemini CLI, Cursor, VS Code, Antigravity):

```sh
npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy
```

- `--copy` writes real files instead of symlinks (safe on Windows and OneDrive).
- Add `--no-telemetry` if you prefer no CLI telemetry.
- Re-running the same command pins the skill and records the resolved hash in `skills-lock.json`; it does not touch `.synaptic/`.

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

1. **Scope & reach:** one project folder, several folders (user-global brain), or a multi-folder workspace.
2. **Coverage & role:** a 2–4 line context capsule stored in `BRAIN.md` (not persona or tone).
3. **Capture policy:** `selective`, `balanced` (default), or `capture-all`. You can change this one word later.
4. **Main topic clusters:** seeds `knowledge/INDEX.md` and your first `{cluster}/_index.md`.
5. **Working conventions & guardrails (optional):** stored in `harness/` as a deployable source; only written outside the brain if you approve the diff.

Setup then:

- creates `.synaptic/` from bundled templates,
- adds one short `<!-- BEGIN:SYNAPTIC -->` pointer block to `AGENTS.md` or `CLAUDE.md` without altering your own rules or persona,
- reports each capability honestly (`verified`, `not enabled`, `needs checking`, `unavailable here`, or `failed/pending`), and
- offers an optional 10-minute guided walkthrough.

> **Already have your own harness?** Decline `BEGIN:SYNAPTIC-RULES`, optional hooks, and `/` command stubs during setup. See [Coexisting with your own harness](advanced.md#coexisting-with-your-own-harness).

## Step 3 — Complete your first loop

1. **Work normally.** Your agent boots from `.synaptic/BRAIN.md` and appends short journal breadcrumbs during meaningful turns (best-effort instruction; optional shell hooks add a mechanical activity marker where supported).
2. **Consolidate when something is worth keeping.** Run `/synaptic-consolidate` (or ask *"save that decision to the brain"*). The agent writes or updates an atomic note, links related pages with `[[wikilinks]]`, and registers it in the cluster `_index.md`.
3. **Cold resume in a fresh chat.** Open a new session and ask *"resume where we left off"* or a question about what you just saved. The agent reads `BRAIN.md` → `knowledge/INDEX.md` → `{cluster}/_index.md` → the note, and cites the file path.

## Daily commands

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
