# Upgrade an existing brain

The engine is **1.8.1 — Multi-folder workspaces**; its brain format remains **1.0**. This is not a
knowledge-format migration. 1.8.1 adds rules for brains in additional session folders; a
single-folder session behaves as in 1.8.0. A brain that keeps the default wikilink mode sees no new
`check.js` findings; `links`, `exclude` and `evidence_levels` in `BRAIN.md`, and `evidence` on a
node, carry meaning since 1.8.0 ([changelog](CHANGELOG.md)).

## Which path do I need?

| Your current setup | Path |
|---|---|
| **Engine `1.7.2` or newer** (brain schema `1.0`) | Use **Quick upgrade** below. Your notes stay untouched; no migration runs. |
| **Engine `1.0` to `1.7.1`** (brain schema `1.0`) | Do **not** invoke the old `/synaptic-upgrade` first. Give your agent the selected `v1.8.1` package and [docs/UPGRADE-TO-1.7.2.AGENT.md](docs/UPGRADE-TO-1.7.2.AGENT.md) so the new engine reloads before host detection. |
| **Pre-v1 brain** (`v0.3` / `v0.4` / `v0.5`, no `BRAIN.md` or schema `< 1.0`) | Supervised schema migration: [docs/UPGRADE-v0.3-to-v1.md](docs/UPGRADE-v0.3-to-v1.md) (overview) and [docs/UPGRADE-v0.3-to-v1.AGENT.md](docs/UPGRADE-v0.3-to-v1.AGENT.md) (runbook). |

Real host acceptance for the optional previews (VS Code, automatic curation) remains pending.

## Quick upgrade (from 1.7.2+)

**With a terminal (Node/`npx`):**

```sh
npx skills add diego-alfadev/synaptic-core@v1.8.1 --copy
```

This updates the `synaptic` skill files and records the pinned commit and hash in
`skills-lock.json`, leaving `.synaptic/` untouched. It does not include the release tarball's
generated `SOURCE.json`; if you require strict release-receipt verification (`--verify-skill`), use
the release-package route below instead.

**Without Node, or for strict SHA-256 release verification**, paste this into your agent:

```text
Upgrade my Synaptic skill to v1.8.1 from https://github.com/diego-alfadev/synaptic-core/releases/tag/v1.8.1
Use the synaptic-1.8.1.tar.gz asset (not "Source code"), verify SHA256SUMS and manifestSha256 before running anything from it, back up the old skill, keep my .synaptic/ brain untouched, reload the new SKILL.md, then report what works here.
```

The old engine installs the selected verified package and then reloads the new skill before host
detection. A scope-safe bridge completes baseline setup; optional commands, hooks and MCP do not
block it. Unknown adapters remain limited with user-paste instructions only. Every write outside
the brain needs a supported adapter, exact approved plan, fresh byte-preserving backup and rollback.
Missing loading proof never triggers repair, and setup never requests a canary. For optional manual
debugging, `synaptic ping` returns only the loaded token without tools; `synaptic status` remains
its compatibility alias, retained in 1.8. Ask explicitly for a situation report to inspect work items.

VS Code users have a [project setup and recovery guide](docs/integrations/vscode.md), including the
assisted no-Node/no-MCP route. Package integrity and project-file transactions do not prove host loading.

## Start from one exact release (strict verification)

**Entering from 1.7.2.** Its installed `/synaptic-upgrade` already installs the selected verified
package and rereads it before host detection, so give it the selected package directly.

**Entering from an engine older than 1.7.2 (including 1.6).** Do not start by invoking its installed
`/synaptic-upgrade`: that version still contains its old detection order. Give the agent the
selected complete package and the [entry instruction](docs/UPGRADE-TO-1.7.2.AGENT.md) first.
It prepares the new procedure's exact recoverable plan; only after the selected files are
installed and reread does the new engine perform host detection. This explicit handoff is
required; the new package cannot change an old entry point before the agent reads it.

Give its GitHub page or authorised local package to your existing agent. The package records its
source commit in `RELEASE-MANIFEST.json`; the skill retains `MANIFEST.txt` and generated `SOURCE.json`.
Use the release page's manifest digest: the line `manifestSha256` in its notes, also found in the
attached `PREPARED-RELEASE.json`. Matching a package to its own manifest checks
consistency; a trusted release identity/digest establishes which source you intended to install.

First use trusted host hash capabilities to compare `RELEASE-MANIFEST.json` with the digest from
the selected release page. Before executing a downloaded verifier, independently check its bytes
against that authenticated manifest, or use an already trusted installed verifier. Running unverified
code from the package cannot authenticate that same code.

Then, with permitted Node commands, verify the staged package before any live write:

```sh
node /path/to/package/tools/package-release.js --verify /path/to/package --sha256 <release-manifest-digest>
```

Without Node, the agent uses permitted file/hash capabilities against the same manifest. If it
cannot establish completeness or content integrity, report that limit and stop before installation.
If downloads are denied, accept an authorised complete local package; do not bypass restrictions.
Do not use a floating `main` URL or mix files from different releases.

## Already using the current file format

1. **Keep your brain.** Back up the installed skill and affected host settings. Do not replace your
   knowledge or journal with the release's templates or a stale staging copy.
2. **Update the complete skill bundle.** Inventory safe destinations and existing scope, install
   the selected package, then reload its new procedures before detecting host integration. Do not
   write both carriers by default or add user/global wiring. Review the
   exact files/settings it changes. All files must come from the same pinned release and be verified
   in staging before live writes. Engine version and brain file format are separate.
3. **Report your working mode.** Distinguish file presence, configured hooks/tools and actual
   execution. Missing proof leaves integration unproven while baseline setup succeeds. A fresh
   session and capture check can be run separately when the owner chooses; they never trigger repair.

One brain-side step the bundle update does not do for you:

- **The playground ignore rule.** Closing a playground now moves it to
  `playgrounds/archive/<year>/<id>/`. In a git brain, `playgrounds/.gitignore` must contain both
  `*/scratch/` and `archive/*/*/scratch/`. A 1.6 brain usually has no such file; `/synaptic-upgrade`
  creates it or adds the missing line. Check it before the first close, or the next commit records every
  archived scratch asset, which cannot be undone without rewriting history.

For the current schema 1.0, knowledge files do not need a format migration. A future
release must state explicitly if that changes.

Installation is an agent-led operation, not an unattended installer. The package tool only builds
and verifies files: it does not modify your brain or host settings. The agent must preserve fresh
preimages, show the bounded diff and apply only the selected targets recoverably. Optional hook
activation/trust and MCP registration are separate host actions with their own evidence.

An identical engine version does not mean an intact install. When Node is available:

```sh
node /path/to/package/tools/package-release.js --verify-skill /path/to/installed/skill
```

This checks the retained inventory and byte hashes, including missing or modified files. Modified
files need review; do not overwrite them merely to obtain a passing check. Without Node, perform
the same comparison with permitted host capabilities or state that verification is incomplete.

## Adopt the work-item model at your own pace

1.7 records work in `tasks/INDEX.md` (one row per task) and `proposals/INDEX.md` (candidates); a
playground gets a `tasks.md` only when the work cannot be resumed from the request and its current state.
A 1.6 brain lists its playgrounds in the journal instead. The new model is optional and per brain:

- When the journal lists active playgrounds, `/synaptic-upgrade` offers to create `tasks/INDEX.md`.
  Declining changes nothing until the first task creates it anyway; you can also ask to adopt later.
- When the index is created, each playground in the journal list becomes an open legacy row
  (`home: playgrounds/<id>/`). Its folder is not touched, and the journal keeps one pointer line.
- New work gets the new shape. Converting an old playground to a `tasks.md` is optional, one item at a
  time, only when you ask.
- Task files another tool owns (for example ODD's `odd/tasks/<feature>.md`) are read in place, never
  copied. You decide the owner once; it is recorded as one `Task files:` line in `BRAIN.md`.
- Nothing is deleted on close any more: a closed playground moves to `playgrounds/archive/<year>/<id>/`.

Explained for people, with an example: [Work items](docs/concepts/work-items.md).

## Choose the supported path for your environment

| Environment | Expected path |
|---|---|
| MCP cannot be installed | Files/skills remain the working path. Test native hooks separately if allowed. |
| Node tools are available, MCP is not | CLI search/checks may be used independently of MCP. Invocation still needs a user or agent. |
| MCP is permitted | Register it through the verified host integration; check discovery and a real tool call. |
| Hooks cannot run | State that capture is agent-driven. Do not claim passive capture or automatic loss detection. |

## Before you rely on it

Verify the selected host/version, a fresh instruction-loading proof, one useful capture and a cold
resume. During setup or an explicit verification check, review which capabilities were observed.
Where no executable observer is permitted, verification is manual and a change may remain unnoticed
until that check. Retain direct file access; an automatic host switch must be tested before it is claimed.

## Restore

Restore only the files/settings changed by the upgrade. Preserve newer knowledge and journal work.
If a target was edited after installation, review that edit before replacing it. Backups must
preserve source bytes, including line endings. Never use a whole old brain snapshot as a shortcut.

Older file formats use the migration guides and tools from the same package/source commit. Do not
fetch migration dependencies from main. Keep that longer procedure outside short release notes
and the main first-run path.
