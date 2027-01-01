# How Synaptic works (v1.8.1)

Synaptic keeps knowledge in plain Markdown files. Your host supplies the agent and any permitted
triggers or tools. At setup, you pick a working mode that matches what that environment actually
allows and verifies.

For the full formal contract, capability matrix and release gates, see
[the operating model](docs/OPERATING-MODEL.md). Browse all user guides from [Docs home](docs/README.md).

## The daily loop

<p align="center">
  <img src="docs/assets/synaptic-lifecycle.svg" alt="Five-step Synaptic lifecycle: install one skill, set up the brain, work normally, consolidate on request, resume and share" width="100%">
</p>

1. **Boot (small and bounded).** At session start the agent reads one short file:
   `.synaptic/BRAIN.md`. It does not load the whole brain.
2. **Navigate by index.** When it needs context, it follows `knowledge/INDEX.md` → the relevant
   `{cluster}/_index.md` → the one or two notes that answer the question.
3. **Work and capture.** You work normally. Meaningful turns can leave short breadcrumbs in
   `journal/_current.md` (either as an agent instruction or through an optional host hook).
4. **Consolidate on request.** Run `/synaptic-consolidate` (or ask the agent to save what matters).
   It turns raw notes into linked atomic pages, updates the index, and avoids duplicating facts.
5. **Hand over from files.** Run `/synaptic-handover` when someone covers for you or joins the
   project. It builds a day-1 brief strictly from what is recorded in the brain.

## A tiny worked example

Suppose you agree during a session that releases require sign-off from the risk lead before Friday
noon:

1. **Capture:** you run `/synaptic-consolidate` (or say *"save that release sign-off decision"*).
   The agent writes `.synaptic/knowledge/releases/signoff-policy.md` with `type: decision`,
   `status: active`, `updated: <date>` and adds one line to `knowledge/releases/_index.md`.
2. **Resume in a fresh session:** you open a new chat and ask *"who signs off releases?"*. The agent
   reads `BRAIN.md` → `knowledge/INDEX.md` → `releases/_index.md` → `signoff-policy.md`, and
   answers with the source file path.
3. **Handover:** running `/synaptic-handover` pulls that same decision into the *Key decisions*
   section of the brief without rewriting anything by hand.

## If MCP cannot be installed

Use files and skills. If native hooks are permitted and verified, they can record activity without
MCP. If Node commands are permitted, CLI tools (`tools/check.js`, `tools/cortex.js`,
`tools/graph.js`) can read, search and check without MCP. Assess each separately. If neither is
available, capture and curation remain explicit agent actions.

MCP connects tools to a host; it does not activate capture or make the model maintain knowledge. An
optional component that is off is not broken. A required capability that failed must not be hidden
behind an apparently successful setup.

## A useful setup receipt

An illustrative receipt might say:

- Knowledge files: read/write checked at the recorded time.
- Capture: agent-driven; automatic event capture not enabled.
- Curation: requested explicitly; most recent saved result linked.
- Tools: direct files; optional CLI/MCP not enabled in this profile.
- Monitoring: explicit checks only; last-check time displayed.

Another verified host profile may add native capture, connected tools or an automatically triggered
curation workflow. It must name the observed trigger and result rather than reuse the same receipt.

## What "verified" means

A check passed for a specific host, configuration and time. It is not a promise of continuous health.
Without an executable observer, a later disconnect can remain unnoticed until the next check.
Setup and diagnostics show that limit rather than claiming automatic warnings that cannot run.

## Upgrade and resume

Start from one exact release. Install the updated `synaptic` skill (or stage and verify the full
release tarball), keep your existing knowledge and journal in place, and review any proposed wiring
changes before applying. Installation, instruction loading, capture and tool connection each get
their own checks.

A fresh-session resume proves the agent used retained evidence. It does not prove every future fact
will be captured, or that all model judgments are correct. Keep source links and reversible changes.

## Automatic curation and the stable release gate

The first stable release requires at least one supported profile where a real event starts model
curation, the agent saves its result, a checker verifies persisted output, and failures remain
visible. Restricted profiles may stay assisted. The optional Codex curation adapter currently
creates unpromoted drafts from selected saved sources; unsaved chat facts, wiki promotion and live
acceptance remain separate work. See [the operating model](docs/OPERATING-MODEL.md) and
[codex-curation](docs/integrations/codex-curation.md).
