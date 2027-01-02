# Advanced Setup

Everything beyond the default one-skill Quickstart: keeping your existing harness in charge, strict SHA-256 release verification, CI pinning, node stores, optional local Cortex CLI/MCP, and capture hooks.

## Coexisting with your own harness

Synaptic is designed to sit beside your rules and tools without replacing them.

- **Keep only the L1 bridge:** allow the short `<!-- BEGIN:SYNAPTIC -->` block in `AGENTS.md` or `CLAUDE.md`, and decline **`BEGIN:SYNAPTIC-RULES`** (an optional auto-generated copy of `.synaptic/harness/conventions.md` and `guardrails.md`), optional hooks, and `/` command stubs during `/synaptic-init`.
- **Keep your task files where they live:** if another tool owns task tracking (for example ODD at `odd/tasks/`), tell init `Task files: owned by <harness> at <path>`. Synaptic records that line once in `BRAIN.md` and reads those files in place without copying them.
- **Cursor rule snippet (manual):** the presence of `.cursor/` never authorizes automatic writes. If you want a Cursor pointer, add this snippet manually to your chosen rule file:

  ```text
  This project has a Synaptic brain. See AGENTS.md (BEGIN:SYNAPTIC block) for instructions.
  Read `.synaptic/BRAIN.md` at session start. Commands: /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover (routine: /synaptic-upgrade)
  ```

- **Session memory (for example Engram):** it works beside a brain with no setup. Engram remembers what happened; `.synaptic/` keeps the curated knowledge that should last, and those files remain the source of truth for it. To avoid noting each event twice, you can attach it (not in 1.8.1; it comes with the next release): say *"Use Engram as this brain's session memory"*. The agent shows you one sentence for `BRAIN.md` and one line for the journal; from then on the agent is told to keep only where work stopped, the next step and open questions in the journal, and to use the full journal in sessions without Engram. Consolidating is not a backup of Engram: detail that did not reach a note lives only there. Do not attach it to a shared or user-global brain. See [how capture works](../concepts/capture-and-consolidation.md#already-using-a-session-memory-such-as-engram).

## Strict release verification (tarball and SHA-256)

`npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy` pins the tag and records a hash in `skills-lock.json`, but it does **not** include the release tarball's generated `SOURCE.json`.

When you require full release-receipt verification (or have no Node):

1. Download `synaptic-1.8.1.tar.gz`, `SHA256SUMS`, and `PREPARED-RELEASE.json` from the [v1.8.1 release page](https://github.com/diego-alfadev/synaptic-core/releases/tag/v1.8.1) (never the auto-generated "Source code" archive).
2. Compare `RELEASE-MANIFEST.json` against the `manifestSha256` digest published on the release page (and in `PREPARED-RELEASE.json`) using trusted host hash tools before running any code from the archive.
3. With Node 18+, verify the staged package before writing to any live skill folder:

   ```sh
   node /path/to/package/tools/package-release.js --verify /path/to/package --sha256 <release-manifest-digest>
   ```

4. After installation, verify an existing skill bundle has not drifted or lost files:

   ```sh
   node /path/to/package/tools/package-release.js --verify-skill /path/to/installed/skill
   ```

See the full procedures in [UPGRADING.md](../../UPGRADING.md) and [`standalone/synaptic/references/package-install.md`](../../standalone/synaptic/references/package-install.md).

## Pin a release for checks in CI

A repository that lints its brain or node store in CI can pin one exact immutable engine release. Record the version and the tarball's SHA-256 once (from `SHA256SUMS` on the release page), then download, verify against the recorded digest, extract, and check. Node 18 or later is enough; nothing is installed.

```sh
VERSION=1.8.1
SHA256=<recorded sha256 of synaptic-1.8.1.tar.gz>
gh release download "v$VERSION" -R diego-alfadev/synaptic-core -p "synaptic-$VERSION.tar.gz" -p SHA256SUMS
echo "$SHA256  synaptic-$VERSION.tar.gz" | shasum -a 256 -c -   # Linux: sha256sum -c -
tar -xzf "synaptic-$VERSION.tar.gz"
node "synaptic-$VERSION/tools/check.js" path/to/.synaptic          # or a node store's folder
```

Without `gh`, fetch the same two assets from `https://github.com/diego-alfadev/synaptic-core/releases/download/v1.8.1/`. Always check your **recorded** digest, not only the downloaded `SHA256SUMS`: that file proves internal consistency, not which release you intended to trust.

## Adopt existing docs as a node store

Use a node store (`synaptic: store`) to lint an existing handbook or shared docs folder in place without creating a bootable brain.

1. Add frontmatter to the folder's `INDEX.md`:
   - `synaptic: store`
   - `description:`
   - `links: markdown` (or `both`) when docs use `[text](path.md)` links
   - `exclude:` for payload folders that are not nodes
   - `evidence_levels:` only if nodes will carry `evidence:`
2. Add standard frontmatter (`description`, `type`, `status`, `updated`, `tags`) to each node. Keep filenames kebab-case and unique by name across the folder (`README.md`, `INDEX.md`, and `_index.md` are MOC files, never nodes).
3. Run the checker from a repository checkout or pinned release tarball (the `tools/` folder does not ship inside the skill bundle):

   ```sh
   node /path/to/synaptic-1.8.1/tools/check.js path/to/docs-folder
   ```

> **Do not add a `BRAIN.md`** to a node store — not even an empty one. A store is meant to be checked, never booted; `check.js` flags any folder containing both `synaptic: store` and `BRAIN.md` as an `ERROR`. Full contract: [`standalone/synaptic/references/init.md`](../../standalone/synaptic/references/init.md).

## Optional local Cortex CLI and stdio MCP server

Cortex is an optional, read-only local preview over current Markdown files — no model API, network call, or background daemon is needed.

- **Where the tools live:** `tools/` (`check.js`, `graph.js`, `cortex.js`, `mcp/server.js`) ships in the repository and release tarball — **not** inside `npx skills add`.
- **Node floor:** existing CLI tools (`check.js`, `graph.js`, `export.js`, `cortex.js --no-sqlite`) run on **Node 18+**. The SQLite/FTS5 path is validated on **Node 24** and falls back automatically to unranked direct-file lexical search if `node:sqlite` is unavailable.
- **Commands:**

  ```sh
  node tools/cortex.js /path/to/.synaptic status
  node tools/cortex.js /path/to/.synaptic search "current decision"
  node tools/cortex.js /path/to/.synaptic read knowledge/topic/decision.md
  node tools/graph.js /path/to/.synaptic --neighbours eu-retention-window --type contradicts --direction both
  node tools/mcp/server.js /path/to/.synaptic
  ```

- **Cache opt-in:** the default FTS index lives in memory. Pass `--cache-dir /existing/private/directory` only if you want a local SQLite cache file (treat it with the same confidentiality rules as the brain itself).
- **MCP limits:** newline-delimited stdio JSON-RPC (`2025-11-25`), read-only tools (`brain_status`, `brain_search`, `brain_read`), no HTTP transport, no write tools. Details: [Minimum local Cortex](../concepts/cortex-local.md).

## Optional capture hooks and host integrations

- **Capture hooks (shell/PowerShell):** host-run scripts that append a content-free activity marker to `journal/_activity/` on supported events (`Stop`, `SessionStart`). Recipes live in [`recipes/session-end-consolidate.md`](../../recipes/session-end-consolidate.md); honest per-host support is tracked in [`standalone/synaptic/references/capture-hooks.md`](../../standalone/synaptic/references/capture-hooks.md).
- **VS Code (Copilot):** [project setup and assisted recovery](../integrations/vscode.md) (live pilot gates stable).
- **Codex automatic curation:** [optional draft-curation adapter](../integrations/codex-curation.md) (under preparation; using a brain in Codex manually works like any other host).
- **Verify a new host:** follow [the acceptance protocol](../integrations/ACCEPTANCE.md) to record live evidence.

---

Back to [Docs Home](../README.md) · [Synaptic README](../../README.md)
