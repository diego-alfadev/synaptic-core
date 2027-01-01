# Concepts — the deep theory behind synaptic-core

For current behaviour, trigger requirements and support evidence, start with the
[operating contract](../OPERATING-MODEL.md). These concept pages explain the design;
they do not prove that a host has loaded instructions or enabled automation.

This folder holds the deep theory relocated out of the [README](../../README.md): the *why* behind the pattern, with the substance and nuance kept intact. The README is the captivating front door; this is where the depth lives. It is routed by this `_index.md` — a Map of Content that dogfoods the same MOC-of-MOCs pattern a Synaptic brain uses on itself.

Read it newcomer-first, top to bottom — each doc is self-contained, opens with a one-line "what this is", and cross-links its siblings at the bottom.

1. [RAG vs a plain wiki vs an AI Brain](./rag-vs-wiki-vs-brain.md) — the core distinction: three different jobs, and why we bet on write-time curation over read-time retrieval.
2. [Navigation and the two-plane model](./navigation-and-planes.md) — how an agent boots and navigates in ~3–4 bounded hops, and the wiki/harness planes (with persona deliberately left out of both).
3. [Capture is a dial — and the consolidation formula](./capture-and-consolidation.md) — the two orthogonal dials, the always-on breadcrumbs, the six-step formula, the honest manual trade, and a suggested cadence.
4. [Typed edges — what makes the graph relational](./typed-edges.md) — the frozen seven-edge vocabulary, the three honesty rules, and the GraphRAG "direction, not claim" caveat.
5. [Epistemic honesty — the governance argument](./epistemic-honesty.md) — source, confidence, and bias-check metadata that make a brain traceable, falsifiable, and defensible for regulated and audit-sensitive work.
6. [Matrioshka architecture — CORE, Cortex, Ecosystem](./architecture-matrioshka.md) — the single runtime test that draws the layers, the proven ideas the substrate is built on, the deferred horizon, the optional tooling, and the full directory layout.
7. [Local-vs-remote data boundary](./local-vs-remote-boundary.md) — where the data actually goes: the four-layer boundary table, the "only one egress point" argument, and the honest limit that Synaptic adds no new egress but does not police it — the governance line for a regulated enterprise client.
8. [Verb contract — our four verbs vs Cognee's](./verb-contract.md) — the authored-verb mapping (`consolidate` / `weave` / `synthesize` / `maintain`) against Cognee's, and why `memify` is not a separate CORE verb but a Phase-4 direction gated on a usage signal CORE lacks.
9. [Reach — how far a brain sees](./reach.md) — reach = harness placement, not folder location; the three reference points on one axis (folder / workspace-broad / user-global); "one reach at a time" in v1.4.0; and the leak rule as the whole confidentiality control.
10. [`status` vs `lifecycle`](./status-vs-lifecycle.md) — the two orthogonal, optional frontmatter axes: content trust/freshness vs role/actionability; which axis labels and which flags (neither hides); the combined-value corners; and why neither bumps the schema.
11. [Simplicity guardrail](./simplicity-guardrail.md) — the standing rule that keeps "just files, zero runtime, any agent" true as the product grows: the three-point (optional · files-only intact · no schema bump) design-time check.
12. [Work items — proposals, tasks and playgrounds](./work-items.md) — how work is recorded and closed from 1.7, external task files read in place, and adopting it gradually from 1.6.

---

See also: the [README](../../README.md) (front door) · the [ROADMAP](../../ROADMAP.md) (what shipped and the honest Cortex horizon).
# Local runtime candidate

- [MemoryLog](memory-log.md) — journal-first capture, optional Engram and recovery.
- [Minimum local Cortex](cortex-local.md) — read-only CLI/MCP and explicit fallback levels.
