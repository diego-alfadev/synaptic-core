> Positioning overview for **v1.8.1**. Formal behaviour, support status and release-gate evidence
> are defined by [the operating model](docs/OPERATING-MODEL.md) and [README.md](README.md).

# SYNAPTIC-CORE — Pitch

---

## Tier 1 — What it is (60-second read)

Synaptic is a folder of plain Markdown files that turns your daily work into a knowledge graph any AI agent can navigate in seconds. It travels with you when the project ends, works with any agent you use today or tomorrow, and works from plain Markdown files with no platform or database to run.

**For People**
- Stop re-briefing your agent every session — one boot file loads your full context in seconds
- Your accumulated knowledge is yours: portable, readable without any tool, and never locked to a service
- Hand over a role with something real, not a dump of meeting notes
- Knowledge compounds — every session adds to the graph; it gets smarter with every project

**For Projects**
- An agent reads one file and already knows the scope, conventions, guardrails, and where everything lives — before writing a single line
- Decisions, patterns, and playbooks accumulate through real work; a short consolidation pass at the end of meaningful work reduces the re-briefing, onboarding, and handover tax
- No re-briefing between sessions; no tribal-knowledge dependency on the person who left

**For Companies**
- A contractor finishes; their successor picks up the brain and continues — no knowledge walks out the door
- No new platform to procure, no rollout, no vendor dependency — runs on a laptop with a text editor and an AI agent
- Auditable by default: compliance can read every file; nothing is opaque
- Works on-premise, air-gapped, or in any cloud — it is a folder of Markdown files

**Where to start:** follow the one-skill Quickstart in [README.md](README.md#quickstart) (`npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy`, or paste the short prompt for no-Node setups). See [ROADMAP.md](ROADMAP.md) for the longer-term horizon.

---

## Tier 2 — Technical foundations (why it is robust)

### MOC-of-MOCs navigation — bounded retrieval (~3–4 hops)
`BRAIN.md` (single boot file, ≤110 lines) → `knowledge/INDEX.md` (hub: one-line summary per cluster) → `{cluster}/_index.md` (sub-MOC: one-line summary per node) → open only the 1–2 relevant nodes. The one-line summaries are the mechanism. This depth is constant regardless of brain size — you never read 10 files to get one insight. A node not reachable from a MOC does not exist.

### The 6-step consolidation formula — the brain grows correctly on its own
An explicit, agent-agnostic algorithm embedded in every `BRAIN.md` as the **capture contract**: (1) Classify — durable knowledge vs. record vs. lesson vs. task artifact vs. noise; (2) Atomicity test — promote only when a pattern recurs (2+ instances) or the decision/lesson is reusable; (3) Generalize — strip the anecdote, keep the concept; (4) Place & link — atomic node in the right cluster, frontmatter, `[[wikilinks]]`, register in `_index.md`; (5) Dedupe / SSOT — search first, update don't duplicate; (6) Quality gate — professional and verifiable only, soft budget or `type: reference`, `updated:` stamped, reachable from a MOC. Any agent that runs this formula produces a navigable graph, not a pile of notes.

### 3-concern separation — knowledge · operating rules · persona
Three concerns are explicitly separated and never mixed:
- **Knowledge** lives in the brain (`knowledge/`, `registries/`, `references/`) and is read on demand via MOC.
- **Operating rules** (commit conventions, guardrails) live in `harness/` as a **deployable source**: `/synaptic-init` or a reviewed setup update deploys them into the outer harness (`AGENTS.md` / `CLAUDE.md`) only with explicit approval; at work-time the agent reads the outer harness, not the brain's `harness/` folder. The brain keeps the copy so the harness is regenerable on any machine.
- **Persona** (tone, chat language, agent personality) lives in the outer harness only — never in the brain.
The brain stays knowledge-focused; the harness stays rule-focused; portability is preserved. A Jarvis-persona agent and a vanilla agent share the same brain without conflict.

### Write-time curation (schema-on-write) + raw fallback — not read-time RAG-over-raw
Two schools exist: **write-time curation** (our approach) curates knowledge on the way in — expensive ingestion, cheap and near-deterministic retrieval; **read-time reasoning** (RAG-over-raw) stores raw content verbatim and re-derives answers per query — cheap ingestion, expensive and variable retrieval. We chose write-time curation because agents re-read the same context constantly: curate once, read cheap forever. Curated knowledge is auditable, portable, and stable — a teammate or any agent gets the same coherent answer, not a fresh re-derivation. We are a pragmatic hybrid: knowledge nodes are curated (schema-on-write), and verbatim payloads live in `references/raw/` for the rare fine-detail query (schema-on-read fallback). Best of both worlds.

### Frontmatter + tags — FTS-ready surface
Every node carries `description`, `type`, `status`, `updated`, and `tags`. Tags are present in v1 specifically as the indexable surface for future FTS / RAG / semantic search — so the format never needs forking when those layers are added. `description` feeds search and the embedding input.

### Two-engine migration — mechanical + guided agent rearrange
Upgrading a v0.x brain runs in two distinct engines: **Phase M** (deterministic file operations — safe to run as a script or a cheap agent; stages files, never deletes) and **Phase C** (mandatory capable agent — content judgment for link conversion, MOC creation, consolidation formula applied retroactively, harness triage). The split is deliberate: Phase M is cheap and reversible; Phase C is where the real re-wiring happens and cannot be scripted away.

### Matrioshka layering — 0-install-capable CORE → optional TOOLS → ECOSYSTEM
Three concentric layers, each independent of the outer ones. **CORE**: pure Markdown and YAML, zero dependencies, works everywhere including air-gapped corporate environments. **TOOLS / local Cortex** (optional, zero-dep, Node ≥ 18; SQLite/FTS5 preview validated on Node 24): `check`, `migrate`, `export`, `vault-open`, `graph`, `deploy`, `cortex`, read-only stdio MCP server (`tools/mcp/server.js`), and release/integration helpers. **ECOSYSTEM** (horizon): semantic search / RAG, shared team governance, multi-brain coexistence. Removing the outer layers does not break the inner ones. CORE is the non-negotiable foundation.

### Standing on
Synaptic-core's substrate is assembled from validated PKM and agent-skills patterns: **Zettelkasten atomicity** (one concept per node) · **Obsidian MOCs** (bounded hub → cluster → node navigation) · **Karpathy LLM-wiki** (write-time curation, coherent pages over raw chunks) · **Anthropic Agent Skills progressive disclosure** (metadata → body → references, token-efficient) · **Engram-inspired files-authoritative governance** (files are truth, any index is derived). **GraphRAG semantic-nugget retrieval** is on the horizon (ROADMAP), enabled by the v1 frontmatter contract, not needed in CORE. See [`docs/concepts/architecture-matrioshka.md`](docs/concepts/architecture-matrioshka.md) for the full technique-to-mechanism mapping.

### Roadmap
The v1 file contract (frontmatter + tags + INDEX + `[[wikilinks]]` + registries) is the deliberate indexable surface so platform-mode additions attach without forking the format. **Already shipped as optional previews:** the local **Cortex CLI** and read-only **stdio MCP server** (`tools/cortex.js`, `tools/mcp/server.js`, with an in-memory or explicit local SQLite/FTS5 index that falls back to direct-file lexical search), plus optional `evidence` / `evidence_levels` provenance metadata. **Still on the horizon:** **semantic search / RAG** (embeddings over nodes), **shared / team governance** (committed repo + CODEOWNERS + peer-review ladder), and **multi-brain coexistence** on the same path. See [ROADMAP.md](ROADMAP.md).
