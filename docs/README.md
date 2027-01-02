# Synaptic Documentation

Everything you need to install, use, upgrade, and understand **Synaptic (`v1.8.1`, brain schema `1.0`)**. Plain Markdown files stay the foundation; every optional tool and integration stays clearly separated.

## Start here

| You are… | Read this first |
|---|---|
| **A developer with an AI agent** | [Getting Started](guides/getting-started.md) — install the skill, set up a brain, run your first resume (15 min) |
| **A manager, PO, or non-coder** | [For Managers and POs](FOR-MANAGERS-AND-POS.md) — use a brain with plain chat and run leave handovers |
| **Curious what it looks like in practice** | [Use Cases](guides/use-cases.md) and [Worked Examples](guides/examples.md) — real file shapes with invented projects |
| **Upgrading an existing brain** | [Upgrading](../UPGRADING.md) — keep your notes intact and follow the path for your version |
| **Integrating CI, hooks, MCP, or your own harness** | [Advanced Setup](guides/advanced.md) — L1-only coexistence, SHA-256 verification, node stores, local Cortex |

---

## Get Started

- [Getting Started](guides/getting-started.md) — install one skill, set up `.synaptic/`, learn the five words, complete your first loop
- [How Synaptic Works](../HOW-IT-WORKS.md) — the daily loop, a worked decision, and what "verified" means
- [For Managers and POs](FOR-MANAGERS-AND-POS.md) — the minimal no-developer workflow and day-1 handover value
- [Upgrading](../UPGRADING.md) — upgrade routes for `1.7.2+`, `1.0–1.7.1`, and pre-v1 brains

## Use Cases & Examples

- [Use Cases](guides/use-cases.md) — six shipped `v1.8.1` workflows and how to pick your starting setup
- [Worked Examples](guides/examples.md) — a full tour of an invented `acme-checkout` brain and its `/synaptic-handover` brief
- [Pitch](../PITCH.md) — concise positioning for people, projects, and teams

## Core Concepts

Start with the [concept map](concepts/_index.md), or jump straight to the topic you need:

| Area | Pages |
|---|---|
| **Why this pattern** | [RAG vs wiki vs brain](concepts/rag-vs-wiki-vs-brain.md) · [Simplicity guardrail](concepts/simplicity-guardrail.md) · [Matrioshka layers](concepts/architecture-matrioshka.md) |
| **Structure & graph** | [Navigation and planes](concepts/navigation-and-planes.md) · [Typed edges](concepts/typed-edges.md) · [Work items](concepts/work-items.md) · [Verb contract](concepts/verb-contract.md) |
| **Trust & governance** | [Epistemic honesty](concepts/epistemic-honesty.md) · [`status` vs `lifecycle`](concepts/status-vs-lifecycle.md) · [Local vs remote boundary](concepts/local-vs-remote-boundary.md) |
| **Scope & optional runtime** | [Brain reach](concepts/reach.md) · [Minimum local Cortex](concepts/cortex-local.md) · [Capture & consolidation](concepts/capture-and-consolidation.md) |

## Advanced & Integrations

- [Advanced Setup](guides/advanced.md) — L1-only harness coexistence, strict release verification, CI pinning, node stores, Cortex CLI/MCP
- [VS Code Setup](integrations/vscode.md) — project setup and assisted recovery (pilot gates stable)
- [Codex Curation Adapter](integrations/codex-curation.md) — optional event-driven draft curation (under preparation)
- [Host Acceptance Protocol](integrations/ACCEPTANCE.md) — what to record when verifying a new host
- [Capture Hook Recipes](../recipes/session-end-consolidate.md) — optional shell and PowerShell scripts for supported hosts

## Project & Reference

- [Operating Model](OPERATING-MODEL.md) — formal contract, capability matrix, and stable release gates
- [Release Notes](../RELEASE-NOTES.md) · [Changelog](../CHANGELOG.md) · [Roadmap](../ROADMAP.md)
- [Credits and Related Work](CREDITS.md)
- [Executable Checks](../tests/README.md) · [Benchmark Pilot](../bench/README.md) · [Release Handoff](RELEASING.md)

<details>
<summary><strong>Historical & internal engineering records</strong> (kept for traceability, not user guides)</summary>

- **Architecture decisions:** [ADR-001](architecture/adr-001-minimal-cortex.md) · [ADR-002](architecture/adr-002-llm-wiki-first.md) · [ADR-003](architecture/adr-003-deploy-source-and-weave.md) · [ADR-004](architecture/adr-004-local-cortex-cut.md) · [Implementation plan](architecture/implementation-plan.md) · [Research notes](architecture/research-notes.md)
- **Specs:** [Baseline floor 1.7.2](specs/baseline-floor-1.7.2.md) · [Confidentiality levels](specs/confidentiality-levels.md) · [Coordinated brains (proposal)](specs/coordinated-brains.md)
- **Reviews & maintenance:** [Independent review](reviews/2026-11-independent-review.md) · [Artifact harness spike](reviews/2026-11-artifact-harness-spike.md) · [Simplification ledger](maintenance/simplification-ledger.md) · [Parked harness skills](parked/harness-skills.md)
- **Legacy upgrade & release records:** [Upgrade to 1.7.2 (agent runbook)](UPGRADE-TO-1.7.2.AGENT.md) · [Upgrade v1.x to v1.3.0](UPGRADE-v1.x-to-v1.3.0.md) · [Upgrade v0.3 to v1 overview](UPGRADE-v0.3-to-v1.md) · [Upgrade v0.3 to v1 (agent runbook)](UPGRADE-v0.3-to-v1.AGENT.md) · [v1 upgrade and benchmark](v1-upgrade-and-benchmark.md) · [Release notes v1.3.0](RELEASE-NOTES-v1.3.0.md) · [Release notes v1.4.0](RELEASE-NOTES-v1.4.0.md)

</details>

---

Back to the [Synaptic README](../README.md).
