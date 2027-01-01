# Acknowledgments

We studied many peers in the LLM-wiki and PKM space. Synaptic-core converges with them by design — we believe in synergy over competition.

**Origin of the pattern**

- **[Karpathy's LLM-wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)** — the explicit origin of the "compile knowledge into a curated wiki" pattern. We did not invent it; we gave it a direction: accreting a role's knowledge so an agent grows it correctly as you work.

**Design twins and peers we studied**

- **[ScrapingArt/Karpathy-LLM-Wiki-Stack](https://github.com/ScrapingArt/Karpathy-LLM-Wiki-Stack)** — a design twin: its hub/member MOC tree and clean L1/L2 persona split are peers to our MOC-of-MOCs navigation and persona-out model. We cite it as validation of the pattern, not as a rival.
- **[shannhk/llm-wikid](https://github.com/shannhk/llm-wikid)** — its explicit curation discipline (mandatory counter-arguments / data-gaps sections, tiered confidence, source tracing) validated our bias-check + confidence + provenance direction.
- **[nvk/llm-wiki](https://github.com/nvk/llm-wiki)** — the closest zero-runtime substrate peer; its multi-agent, anti-confirmation-bias research approach informed our thinking.
- **[Basic Memory](https://github.com/basicmachines-co/basic-memory)** — a typed Entity-Observation-Relation graph with files authoritative over a rebuildable index; the "robust persistence" horizon our optional Cortex points toward.
- **[obsidianmd/obsidian-skills](https://github.com/obsidianmd/obsidian-skills)** — the official Obsidian agent skills; a reference we studied for how agents work with open Markdown formats.
- **[AgriciDaniel/claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian)** — its lint-observes-never-auto-fixes stance informed our audit's diagnose-only discipline.

**Project-level credits**

- **[Arscontexta](https://github.com/agenticnotetaking/arscontexta)** — the write-validation gate and discovery-first quality gate are directly inspired by Arscontexta's domain-derived patterns.
- **[Engram](https://github.com/Gentleman-Programming/engram)** — the files-authoritative, local-first governance (files are the source of truth; agent-native memory is a cache) is Engram-inspired. Engram keeps session memory, including detail that no file has until it is consolidated; Synaptic keeps curated knowledge. They complement each other.
- **[gentle-ai](https://github.com/Gentleman-Programming/gentle-ai)** — its approach to configuring existing agents informed how the Synaptic bridge wires into a harness without owning it.
- **[GSD (Get Shit Done)](https://github.com/gsd-build/get-shit-done)** — GSD excels at planning and execution; Synaptic excels at memory and knowledge. They complement each other.
- **[ClawVault](https://github.com/ClawVault/ClawVault)** — the wake/sleep lifecycle pattern influenced the session rhythm and journal design.
- **[Roam-Code](https://github.com/roam-code/roam-code)** — multi-platform config detection shaped the `/synaptic-init` harness self-wire step.
- **[skills.sh / agentskills.io](https://agentskills.io)** — the `synaptic` skill package follows the Agent Skills progressive-disclosure format.
- **Zettelkasten / LLM-wiki convergence** — the MOC-of-MOCs navigation and atomic node model follow the Zettelkasten principle (links are the structure; folders are optional organisation), as validated by Karpathy's LLM-wiki work and the llmwiki.app pattern: dense, linked, agent-navigable pages over shallow bullet hierarchies.

We believe in synergy over competition. Synaptic-core is a knowledge standard, not an everything-toolkit.
