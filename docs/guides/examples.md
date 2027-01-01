# Worked Examples

What a real **schema `1.0` (`v1.8.1`)** Synaptic brain looks like on disk. All names, systems, and policies below belong to an invented team (`acme-checkout`).

## Directory layout

```text
.synaptic/
├── BRAIN.md                          ← the only file read at session start
├── knowledge/
│   ├── INDEX.md                      ← hub map of content (one line per cluster)
│   ├── billing/
│   │   ├── _index.md                 ← sub-map (one routing line per note)
│   │   ├── idempotency-keys.md       ← decision node
│   │   └── payment-gateway-contract.md
│   └── compliance/
│       ├── _index.md
│       └── eu-retention-window.md    ← research node with provenance + bias-check
├── registries/
│   ├── _index.md
│   └── environments.md               ← tabular lookup (never eager-loaded)
├── references/
│   ├── _index.md
│   └── raw/                          ← verbatim source drop-zone
├── harness/
│   ├── conventions.md                ← deployable source (not read at boot)
│   └── guardrails.md
├── journal/
│   └── _current.md                   ← thin working-memory resume anchor + log
├── playgrounds/                      ← per-task workspaces (archived on close)
└── templates/                        ← scaffolding for new notes and work items
```

`tasks/` and `proposals/` are created on first use.

## 1. Boot file — `BRAIN.md` (excerpt)

```markdown
---
standard: synaptic-core
schema_version: 1.0
name: "acme-checkout"
scope: "project"
capture_policy: balanced
created: "2026-10-12"
updated: "2026-11-15"
---

# acme-checkout — Synaptic Brain

> The only mandatory read at session start. Everything else loads on demand.

## Context Capsule

**What this brain covers:** Checkout API, payment retries, release gating, and EU retention rules.
**Owner's role:** Backend lead maintaining the checkout service and quarterly compliance reviews.

> Persona, tone, chat-language preference, and agent behavior belong in your harness (AGENTS.md / CLAUDE.md), never here.

## Navigation rule

`BRAIN.md` → `knowledge/INDEX.md` → `{cluster}/_index.md` → open only the 1–2 relevant nodes.
A node not reachable from a MOC does not exist.
```

## 2. Two-hop indexes

`knowledge/INDEX.md`:

```markdown
---
description: "Hub MOC — map of all knowledge clusters in this brain."
type: knowledge
status: active
updated: "2026-11-15"
tags: [moc, index]
---

# Knowledge Index

## Billing
- [[billing/_index]] — Checkout API contracts, retry safety, and idempotency decisions

## Compliance
- [[compliance/_index]] — Regional data retention rules and legal-review contradictions
```

`knowledge/billing/_index.md`:

```markdown
---
description: "Billing cluster index."
type: knowledge
status: active
updated: "2026-11-15"
tags: [moc, billing]
---

# Billing

- [[idempotency-keys]] — Checkout retries reuse a 24-hour key to prevent duplicate charges
- [[payment-gateway-contract]] — Upstream timeout codes and webhook ordering guarantees
```

## 3. Engineering decision note

`.synaptic/knowledge/billing/idempotency-keys.md`:

```markdown
---
description: "Checkout retries reuse a 24-hour idempotency key to prevent duplicate charges"
type: decision
status: active
lifecycle: area
updated: "2026-11-15"
tags:
  - billing
  - payments
source: "session 2026-11-15 · T12/L8"
confidence: high
depends_on:
  - "[[payment-gateway-contract]]"
---

# Checkout idempotency keys

`POST /checkout` accepts an `Idempotency-Key` header cached for 24 hours. Retries with the same
key return the original charge status instead of billing the customer twice.

## Why

Network timeouts on upstream gateway responses produced duplicate charges when mobile clients
retried within 30 seconds.
```

> Typed edges always use block-list YAML (`- "[[target]]"`), never inline (`depends_on: [[x]]`), so the frontmatter parser stays reliable.

## 4. Research / compliance note with `bias-check`

`.synaptic/knowledge/compliance/eu-retention-window.md`:

```markdown
---
description: "EU invoice records require 7-year retention; draft memo proposes 10 years"
type: reference
status: active
lifecycle: resource
updated: "2026-11-15"
tags:
  - compliance
  - retention
source: "references/raw/eu-tax-policy-2026.md §4.2"
confidence: medium
true_since: "2026-01-01"
learned_on: "2026-11-15"
contradicts:
  - "[[draft-ten-year-retention-memo]]"
---

# EU invoice retention window

Finalized checkout invoices for EU customers are retained for 7 years in cold storage. Payment
tokens are purged 30 days after settlement.

---

## bias-check

- Open question: Legal has not yet confirmed whether the 2027 draft memo raises the floor from 7 to 10 years for B2B subscriptions.
- Stops holding if: national tax rules in an operating country impose a longer statutory minimum.
```

## 5. Host bridge — `AGENTS.md` (your rules stay yours)

```markdown
# Project rules
- Answer concisely in plain language.
- Run unit tests before committing.

<!-- BEGIN:SYNAPTIC -->
## Synaptic Brain
This project has a Synaptic brain at `.synaptic/`. Before working: read `.synaptic/BRAIN.md`
and follow its capture contract (files are authoritative over any agent-native memory).
Commands (synaptic skill): /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover · routine: /synaptic-upgrade
<!-- END:SYNAPTIC -->
```

Only the content between `<!-- BEGIN:SYNAPTIC -->` and `<!-- END:SYNAPTIC -->` is managed by Synaptic. Your own rules, tone, and language preferences stay untouched outside it.

## 6. `/synaptic-handover` output (extractive day-1 brief)

Generated strictly from the brain's files — never invented, always in the same five-section order, flagging stale notes and keeping parked binding decisions visible:

```markdown
# Handover brief — acme-checkout   (generated by /synaptic-handover; extractive, files-sourced)

## Project summary
Checkout API, payment retries, release gating, and EU retention rules. Owner is backend lead
maintaining the checkout service and quarterly compliance reviews.

## Owns
- Release-gating pipeline (area) — owner: Alex Rivera [→ knowledge/releases/release-gating.md]
- Gateway v3 migration (project, active) [→ knowledge/billing/gateway-v3-migration.md]
- Legacy invoice export freeze (project, parked/dormant — decision still binding) [→ knowledge/billing/invoice-export-freeze.md]

## Key decisions
- Checkout retries reuse a 24-hour idempotency key to prevent duplicate charges [→ knowledge/billing/idempotency-keys.md]
- Risk-lead sign-off required before Friday noon [→ knowledge/releases/signoff-policy.md]  ⚠ stale — confirm still current
  ↳ replaces [[manual-release-approval]] (archived)

## Where things live / where-to-look
- Deployment runbook [→ knowledge/releases/deploy-playbook.md]
- EU invoice retention rules [→ knowledge/compliance/eu-retention-window.md]
- Environments catalog: registries/environments.md (described, not leaked)

## Open threads
- Gateway v3 migration: verify phase pending (journal Resume Anchor)
- EU B2B retention confirmation  ⚠ stale — still open
```

---

## Next step

- Set up your own brain: [Getting Started](getting-started.md)
- Explore more workflows: [Use Cases](use-cases.md)
- Back to [Docs Home](../README.md) · [Synaptic README](../../README.md)
