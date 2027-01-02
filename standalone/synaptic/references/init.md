<!-- summary: Set up or re-wire a brain — onboarding interview, generate from templates/, wire the harness (bridge, skill install, operating rules, capture hooks, Cursor shim). -->

# /synaptic-init — onboarding, generate, self-wire

> Explicit owner-requested setup only, never normal boot. Follow `references/host-setup.md`:
> read-only inspection, leak/reach gate, adapter-listed targets, fresh byte-preserving preimages,
> approved plan and rollback before any write outside the brain. On upgrade reload the new package
> before its detection runs; the old engine only installs it. L1 baseline completes installation.
>
> Adopting a folder of existing docs as a node store is a different path, with no brain and no
> wiring: *Adopt existing docs as a node store*, at the end of this file.

## Onboarding Interview — /synaptic-init

Ask **1–2 questions at a time**. Build on answers. Generate files from `templates/` when done.

**First-run orientation (only on a true first run — no existing brain).** Before Round 0, say
something like: *"A brain is a small set of plain files that turns your daily work into structured,
searchable, agent-usable memory. I'll ask a few quick questions, then generate everything and wire
it into this project for you. You can stop anytime, and every choice — especially the capture dial
(how much we keep) — is changeable later. Want to continue with `/synaptic-init`? Or just start
working and consolidate later whenever you like."* No tutorial, no slides — just friendly framing,
then proceed to Round 0. Skip this block entirely if a brain already exists.

**Round 0 — Scope:**
> "Is this brain for a project, a role, an organisation, or your life?"

Tailor framing to the answer (e.g. "your stack" for project, "your domains" for org).

**Round 0b — Parts:**
> "Do you want the full brain, or only knowledge: pages and lookup tables, with no journal, tasks or
> rules? You can add the rest later."

Full is the default. On **only knowledge**, follow *Wiki-only brain* below.

**Round 0.5 — Topology (reach): ONE folder or SEVERAL?**
> "Do you work in ONE project folder, or across SEVERAL folders? If several, I'll set up ONE global
> brain that follows you into every folder — you won't have to install it again per folder."

- **"Several folders" → user-global reach is the recommended default.** Take the **global branch**
  below. There is no separate "global mode" — global is just the far end of the reach axis: the bridge
  wired at **user level**.
- **"One folder" →** the existing project-local flow (unchanged), plus a one-line note that they can
  convert to global later (`references/convert-to-global.md`).
- **"Several folders in one session, with a brain of its own in this one"** (a multi-folder
  workspace) → the project-local flow, plus one plain note: *"Hooks and the bridge of this folder load
  only when it is the session's primary folder. As an extra folder, the brain is not booted and
  capture there is manual."* Do not ask about the discovery rule (§a5). An optional question asked
  without context gets answered blind and then goes stale; the rule is available on request.

> **Nesting setup-check (warn, don't guard).** On any `/synaptic-init` inside a folder, first **check**
> whether a higher / user-level `BEGIN:SYNAPTIC` bridge already resolves a brain that would cover this
> folder. If yes, and the user is about to create a **second** brain nested inside that coverage, warn
> **before generating**: *"A global brain at `<path>` already covers this folder. Nesting a second brain
> here creates two active bridges over the same location — behavior is undefined and both may fire.
> Recommend: keep the one global brain, or convert deliberately."* This is **advisory** — proceed only on
> explicit user confirmation; it never hard-fails (v2.0 coexistence is where arbitration lands).
> When the host names other session folders, also check them for `.synaptic/BRAIN.md`, with the same
> eligibility as the resolver: skip one with no `schema_version` or with `fixture: true`. A brain in a
> sibling folder is not nested, so it gets no warning. Report it once: both brains are present in this
> session, and each one owns only its own folder's work (`references/multi-folder.md`).

**Global branch (guided — hide internals; ask only on genuine forks):**
1. **Pick the global root.** Default-propose the home dir (`~/` / `C:/Users/<user>`); confirm; allow a
   chosen broad dev root. The brain is created at `<global-root>/.synaptic/`.
2. **Generate the brain** at the global root from `templates/` (the normal Generate step — no change to
   brain structure).
3. **Identify the declared harness + effective user-level carrier** (`references/host-setup.md`).
   An unknown adapter stops at a leak-safe user-paste snippet; write no external files.
4. **Plan the L1 bridge at user level** — for a supported adapter, list `BEGIN:SYNAPTIC` in the approved transaction for the effective user-level instruction
   context, both pointer lines rewritten to the brain's **absolute** path, **plus the skill's absolute
   path** (grep-recoverable). Never into a foreign committed **or synced** repo. An existing
   `BEGIN:SYNAPTIC-DISCOVERY` block (§a5) stays: it is compatible with a global brain.
5. **Select rule exposure separately** — preserve existing approved rules and selected profile.
   Deploy `BEGIN:SYNAPTIC-RULES` only if listed by this adapter and in the approved plan. Symlink `harness/` **only** on a POSIX local
   (non-synced) path where allowed; on **Windows or any OneDrive/DFS-synced location, symlinks are NOT
   allowed** — emit the block / generate a pointer file.
6. **Optional L4, only if selected:** supported-adapter user-level hooks from `references/capture-hooks.md`,
   with exact targets in the approved plan. Preserve declined/off choices. Missing hooks never block
   L1; use assisted capture instead. Never improvise a hook/MCP path or edit settings to get proof.
7. **Optional L2:** install the skill in the selected verified user-level discovery path; include the skill's absolute
   path into the user-level bridge (step 4) so hosts that don't discover user-level skill dirs can still
   load it by path.
8. **Apply the approved plan, record + report** — use the deterministic setup record in
   `references/host-setup.md`; report
   which folders it now serves, where the wiring lives, the nesting warning, and any host limitation
   (no user-level skill discovery → skill reachable only via the bridge's absolute path; no user-level
   hook path → breadcrumb-only capture).

> **Confidentiality of going global (state it plainly).** User-level wiring means this brain activates
> on **all** the user's work, including other clients' repos. **That is not a leak — it is the user's own
> memory, and a multi-client global brain is fine.** The one control: **never commit or sync this brain
> into a repo** — that IS the confidentiality control. Per-client separate brains are a future
> convenience (coexistence, deferred), not a requirement.

**Round 1 — Coverage + Owner role:**
> "What should this brain cover? What is your role here — developer, lead, analyst?"

These answers become the **Context Capsule** in `BRAIN.md` (2–4 lines: what it covers + owner's role in this project). This is *retrieval framing*, not persona. If the user describes tone, language preferences, or agent behavior: "Those belong in your own `AGENTS.md` (outside the SYNAPTIC block) or your user-level instructions, not in the brain. Here is the exact text: shall I add it to your own `AGENTS.md`, to your user-level instructions, or nowhere?"

**Round 1b — Capture policy:**
> "How selective should this brain be — crown-jewels only (`selective`), balanced (default), or capture almost everything (`capture-all`, good when you have no other memory layer)?"

Write the answer to `capture_policy:` in `BRAIN.md` frontmatter (default `balanced` if unsure).
`capture_policy` is the **PROMOTION axis** — how aggressively the capture contract promotes work
*into the wiki*. It does **not** change the six-step formula, and it does **not** govern the
always-on journal breadcrumbs (those are a fixed-cost, best-effort instruction — see
`references/capture-hooks.md`). Reassurance if they hesitate: "You can change this one word later;
`/synaptic-maintain weave` can also prune a `capture-all` brain back toward `selective`."

**Round 1c — Session memory (only if a session memory's tools, such as Engram's, are in this session):**
> "You already use {tool}. Should it keep what happens in each session, so the brain's journal holds only
> where work stopped, the next step and open questions?"

Not for a shared or user-global brain. On yes, follow `references/capture-hooks.md`, *Session memory beside the journal*.
On no, or with no such tools, the journal works as usual and nothing is written about it.

**Round 2 — Main clusters:**
> "What are the main areas, products, or systems this brain will cover?"

Use the answers to seed `knowledge/INDEX.md` cluster stubs and generate a first `{cluster}/_index.md`.

**Round 3 — Working conventions + guardrails:**
> "Any team norms an inheriting teammate must know — languages per channel, commit style, etiquette? Any hard rules that must never be violated?"

Collect conventions → `harness/conventions.md` (instantiate from the bundled `templates/`). Collect hard rules → `harness/guardrails.md`. Expose them through the selected profile only in its approved adapter plan, or use SKILL.md's read-only approved-rules fallback. Do NOT write a guardrails block into BRAIN.md.

**Round 4 — Registries:**
> "Any lookup tables you reference often — infra resources, repo catalog, glossary, environments?"

Yes → create `registries/{name}.md` from `templates/registry.md` per table; register in `registries/_index.md`.

**Round 5 — Import existing material (optional):**
> "Got an existing context-pack or onboarding doc to import? I can bootstrap the brain from it."

Yes → run /synaptic-ingest on the document now. Queue further documents for post-init.

**Stop condition:** scope + at least one cluster + `harness/conventions.md` exist. Further rounds optional.

After the interview, run **Harness Self-Wire** for the declared harness and selected profile.
Report L1 installation success separately from optional skill/menu/hooks/MCP and loading proof.
Higher levels are opt-in and never block completion. Do not request a ping or fresh-chat proof.

**Day-1 first-value offer (fresh brain only — OPTIONAL follow-through).** Once the brain is generated
and wired, and it is still **empty** (a true first run, no existing nodes), **OFFER** the guided
first-value walkthrough — do not force it: *"Your brain is set up and empty. Want a 10-minute guided
first capture? I'll walk you through capturing one thing you own, retrieving it back, and turning it
into a starter handover brief. Or skip it and just start working — the brain captures as you go either
way."* On **yes**, load `references/day-one.md` and run it (first capture → first retrieval → the
vacation-handover "aha"). On **no**, say the brain is ready and stop. Skip this offer entirely on a
migration/upgrade or when the brain already has nodes. This is an *offered* path, never a gate
(Simplicity Guardrail, `docs/concepts/simplicity-guardrail.md`).

---

## Wiki-only brain

For a handbook, a subject or a shared reference that people consult and correct, or for an owner whose
other tools already handle tasks and session memory. The rest of this file applies with these changes:

- **Interview:** Rounds 0, 0.5, 1, 2, 4 and 5. Skip 1b (capture policy), 1c (session memory:
  there is no journal to narrow) and 3 (rules). The stop condition is scope + one cluster.
- **Generate:** `BRAIN.md` from `templates/BRAIN.wiki.md`, `knowledge/INDEX.md` with one `_index.md` per
  cluster, `registries/_index.md`, `references/_index.md` and `references/raw/`. No other folder: a lesson
  is a page in its cluster, so drop the lessons link from `knowledge/INDEX.md`, and drop any line that
  points at the brain's own `templates/`. If the owner has no tables or no originals, leave that part out
  of `parts:` and out of `BRAIN.md`.
- **Import (Round 5):** choose the route with `references/ingest.md`; the *Save something* steps of
  `BRAIN.md` replace its Step 3. A source with both prose and tables takes both routes. Keep the
  original whenever the owner asks, whatever its size.
- **Wire:** only §a to §a4, with the block below instead of the one in §a. No rules block, hooks, commands,
  nonce or setup record. Tell the owner in plain words whether their agent should load the block by
  itself. Do not offer to install the skill (§b): the brain works by reading alone. On
  VS Code write the block by hand instead of running its helper, which keeps a setup record.
- **Cloud sessions** start from a fresh copy of the repository, and their pages name only `CLAUDE.md`. If the
  owner will use them and there is no `CLAUDE.md`, offer to create one that holds the §a2 import block:
  here this replaces §a2's "none exists → write nothing". Still no setup record. Ask whether a session may
  push its own commits, and write the answer in step 6 of *Save something*; without an answer, `only when
  the owner asks`. Tell the owner that a later session sees only what reached the branch it starts from: a
  change pushed to a session's own branch waits until the owner merges it.
  If the repository is on GitHub and the owner uses Claude, give them the link with its name filled in,
  `https://claude.ai/code/new?repo=<owner>/<name>`, to keep on their phone: it opens the Claude app in a new
  session with the repository chosen. Add `&branch=<branch>` if the brain is not on the default branch. A
  private repository needs the Claude GitHub App installed on it. The session sees only what was pushed.
- **Day-1 offer:** skip it. If nothing was imported, offer to import one document or write the first page.
- **Close:** tell the owner how others use it: they open an agent in this folder. How the folder reaches
  them (repository, shared folder, copy) is the owner's choice. In a Git repository, offer to commit the new
  brain: from then on, each save is its own commit. On a no, Git does not track it and nothing is committed.
  For a chat, the owner attaches the single file that `tools/export.js` makes, and makes a new one after changes;
  what the chat wants to save comes back as the blocks described in `BRAIN.md`.

```
<!-- BEGIN:SYNAPTIC -->
## Synaptic Brain
This project has a knowledge-only Synaptic brain at `.synaptic/`. Before answering or changing anything
about what it covers, read `.synaptic/BRAIN.md` and follow it. Its files are authoritative over any
agent-native memory.
<!-- END:SYNAPTIC -->
```

---

## Generate

**Single source of truth (v1-final §5.1 — NO SEED).** There is **no `seed/` directory**. The
**bundled `templates/` in this skill package are the one and only source** of brain structure.
Instantiate every generated file from `templates/`; the example/starter brain is **assembled on
demand here**, never copied from a hand-edited `seed/` mirror. Structure is **rigid** (the
templates *are* the standard — even weak models fill content, never invent structure); content is
**free**. If `templates/` is missing, generate the layout directly from the spec below and notify
the user.

**v1 layout to generate (instantiated from `templates/`):**

```
.synaptic/
├── BRAIN.md                    ← filled from interview (schema/format version stamp, Context Capsule, capture_policy, Capture Contract, deploy-source pointer, Brain Map)
├── knowledge/
│   ├── INDEX.md                ← cluster stubs from Round 2
│   ├── {cluster}/
│   │   └── _index.md           ← sub-MOC (1-line per node)
│   └── lessons/
│       └── README.md
├── registries/
│   └── _index.md               ← empty index (+ any tables from Round 4)
├── references/
│   ├── _index.md               ← empty existence index
│   └── raw/                    ← verbatim drop-zone
├── harness/
│   ├── conventions.md          ← from Round 3
│   └── guardrails.md           ← from Round 3
├── playgrounds/
│   ├── README.md
│   └── .gitignore              ← `*/scratch/`, `archive/*/*/scratch/` (intermediates never enter git history)
├── journal/
│   └── _current.md
└── templates/
    ├── node.md
    ├── registry.md
    ├── playbook.md
    ├── lesson.md
    ├── task-index.md           ← copied to tasks/INDEX.md by the first task
    ├── proposal-index.md       ← copied to proposals/INDEX.md by the first proposal
    └── tasks.md                ← a playground's task file
```

No `tasks/` or `proposals/` folder at init: work items are created on first use (`references/contract.md` §6).

**Task-file owner (decide once).** If the workspace already has another harness's task files (for
example `odd/tasks/*.md`), ask the owner whether that harness owns task files for this work. Record the
answer in the `BRAIN.md` capture contract's `Task files:` line (`brain`, or `owned by <harness> at <path>`);
when there is no such harness, keep `brain`. Never infer it per session; a later first detection asks the
same question once (external-owner mode, `references/contract.md` §6).

Use real data — no `{{placeholder}}` values in generated files. Report the full file list when done.

---

## Harness Self-Wire

Run only in an owner-requested init, upgrade or explicit repair, never on normal boot. Missing
markers, missing legacy records, missing proof and `failed` do not authorise repair. First apply
the complete transaction contract from `references/host-setup.md`, including fresh preimages and
rollback for every external file. Unknown adapters have no write path: offer only a leak-safe
user-paste bridge for the named effective carrier. No host-config/skill/hook/menu writes or guesses.

**Host-profile precedence (before steps a–f).** Inspect the effective carrier and known setup record
when present; preserve harness, skill path, assisted/off selections and one bridge. For VS Code,
follow `references/vscode.md` before generic steps. Its helper record and selected carrier do not
require a separate RULES marker or generic second AGENTS.md bridge. Use SKILL.md's approved-rules
read-only fallback when exposure is unknown; do not redeploy to resolve uncertainty. All steps below
are conditional on supported adapter, selected scope and exact approved targets. Never re-offer L3
or L4 marked `declined` until the user explicitly re-runs init; never retry a failed level implicitly.

### a. AGENTS.md fragment (idempotent, marker-wrapped)

Use the effective carrier selected by the supported adapter, not a generic additional file. For a
project adapter whose effective carrier is root `AGENTS.md`, inspect `<!-- BEGIN:SYNAPTIC -->` there.
Apply the leak/reach gate before preparing this block, including for user-paste output.

- **Found:** propose replacing its owned block only when changed.
- **Not found:** propose appending it (or creating the carrier), only within the adapter's file list.

In the approved plan use this baseline block; keep it consistent with the selected rules exposure:

```
<!-- BEGIN:SYNAPTIC -->
## Synaptic Brain
This project has a Synaptic brain at `.synaptic/`. Before working: read `.synaptic/BRAIN.md`
and follow its capture contract (route durable knowledge, lessons, playbooks, and task
workspaces as specified; files are authoritative over any agent-native memory).
Operating rules use the selected carrier or the skill's read-only approved-rules fallback.
Commands (synaptic skill): /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover · routine: /synaptic-upgrade
Debug only: for "synaptic ping" ("synaptic status" alias in 1.7.x), reply only "SYNAPTIC-BOOT-OK <nonce>" from loaded context, with zero tools or file reads.
<!-- END:SYNAPTIC -->
```

**Brain pointer (global / seat brains).** The block above hardcodes `.synaptic/` for a brain nested at
the workspace root. For a **global / seat** brain (one `.synaptic/` serving a workspace that holds many
repos, from a higher root or pointed to from elsewhere), keep its bridge in a user-level non-synced
carrier, never the repo. Replace the pointer with the brain's absolute path. For a **user-global** brain (reach = user-level placement), the pointer MUST be the brain's
**absolute** path, and the bridge block MUST also carry the **skill's absolute path** on its own line
(e.g. `Skill: <abs-path>/.claude/skills/synaptic/`) so an agent on a host that does **not** discover
user-level skill dirs can still locate + load the skill by **reading the bridge** (grep-recoverable —
this is the safety net when user-level skill discovery is absent). For a **private** brain over committed
work repos, place the bridge AND the deployed rules at **user level** (the host's user-level instructions)
— **never** write either into a foreign committed **or synced** repo (the leak rule; "synced" = under
`%OneDrive%`/`%OneDriveCommercial%` or any DFS/sync-share root, even if never committed). A grep of the
wired file for a bare CWD-relative `.synaptic/BRAIN.md` MUST be ZERO for a global brain.

> **Command listing in the bridge (Layer-1 discoverability floor).** The `Commands (synaptic skill): …`
> line above is the universal floor: any agent that reads the bridge knows the commands and can invoke
> them by name even on a chat-only host. Enrich it with a **one-line description per command DERIVED from
> the SOT** (each command's `references/<cmd>.md` `summary:` line), changed only in the approved carrier transaction — see
> `references/command-discovery.md`. There is no hand-authored command description anywhere but the SOT.

> **Optional debug nonce.** When this approved bridge transaction adds a nonce, replace `<nonce>`
> with a 6-character alphanumeric token and retain it in the deterministic setup record. Keep an
> unchanged bridge's nonce. `wired` describes installed levels; `proof: unproven` is separate.
> If no nonce is selected, omit the template's Debug line rather than leaving `<nonce>` in a carrier;
> a user-requested ping then returns `SYNAPTIC-BOOT-UNKNOWN` without reads or tools.
> Init/upgrade never ask the user to run a canary or open another chat. Only a user-initiated
> `synaptic ping` (token-only `synaptic status` alias, retained in 1.8) or genuine native-host evidence may
> establish loading proof. Missing proof is diagnosis only; audit reports it once per engine.

### a2. Claude Code boot adapter (the `SYNAPTIC-BOOT` block — v1.6, decision X1a)

Per the Claude Code memory docs (read 2026-11-01): Claude Code loads a project `AGENTS.md` only when
the project has no `CLAUDE.md`; otherwise an `@AGENTS.md` import in `CLAUDE.md` is the route. Without
it the bridge is not loaded and the brain freezes silently (this workspace's own brain had no writes for
weeks). Treat this as a documentation-based capability, not measured loading proof. This adapter
lists only the selected effective carrier and its import target in the approved external-file plan.

1. **Reach gate.** Only for a **project-reach** brain in a repo the user owns. Skip for a global, seat
   or private brain whose bridge lives at user level, and never write into a foreign committed or synced
   repo (the leak rule above). Those cases are specified separately; record `boot: skipped (reach)`.
2. **Confirm** Claude Code from the declared harness, not `.claude/` alone; inspect effective project memory files:
   `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`.
   - **Already wired by the user:** any of them carries an `@AGENTS.md` line outside a code fence →
     write nothing; record `boot: user-import` (never removed by Synaptic).
   - **None exists** → write nothing (native `AGENTS.md` loading should apply); record `boot: native`,
     baseline evidence, leaving `proof: unproven`. No proof request follows.
   - **Otherwise** the target is the committed `CLAUDE.md` (else `.claude/CLAUDE.md`). If only
     `CLAUDE.local.md` exists it may be used, recorded as `personal` (it wires this user only).
3. **Ask first.** Show the exact block, the target file, and the cost: it makes the whole `AGENTS.md`
   (bridge + deployed rules, typically 3–8 KB, about 1–2k tokens) resident in every Claude Code session.
   Write only on a yes; on a no, record `boot: declined` and do not ask again on later boots.
4. **Write or replace, idempotent:** if a `BEGIN:SYNAPTIC-BOOT` … `END:SYNAPTIC-BOOT` block exists,
   replace it whole; otherwise append it after making sure the file ends with a newline and adding one
   blank line. Keep the file's line endings (CRLF stays CRLF). Change nothing else.

   ```
   <!-- BEGIN:SYNAPTIC-BOOT -->
   <!-- Synaptic boot: Claude Code skips AGENTS.md when a CLAUDE.md exists, so import it. Remove this block to unwire. -->
   @AGENTS.md
   <!-- END:SYNAPTIC-BOOT -->
   ```
5. **Record** `boot: claude-md-import`, file and nonce in the deterministic setup record
   (`references/host-setup.md`); preserve any known legacy record. L1 installation succeeds with
   `proof: unproven`; neither init nor upgrade asks for ping/fresh-session proof.
6. **Removable:** a separately requested cleanup may remove the owned four lines only through this
   adapter's approved file transaction, preserving user imports. If native loading changes, report
   a potential duplicate for review; never delete or rewrite the carrier during boot.

The guarantee is therefore **"at most one marker-wrapped block (one `@AGENTS.md` import line) in a
project `CLAUDE.md`, only with approval"** (ADR-002, amended in v1.6). User-level `~/.claude/CLAUDE.md`
for a global brain remains a separate, approval-gated operation. Codex and VS Code adapters follow.

### a3. Codex boot adapter (native instructions)

Documentation snapshot: **2026-11-07**; actual target version and live proof must be recorded per install.
Codex reads global guidance from `$CODEX_HOME` (default `~/.codex`), preferring a non-empty
`AGENTS.override.md` to `AGENTS.md`. In a project it walks the root-to-CWD instruction chain,
again preferring an override; combined instruction bytes are limited (32 KiB by default).
Source: [Codex instruction discovery](https://learn.chatgpt.com/docs/agent-configuration/agents-md).

1. **Inspect before wiring.** Identify the effective Codex home, project root, working directory,
   overrides and instruction-size limit. An existing override can hide the ordinary bridge carrier.
2. **Project reach:** use the existing `AGENTS.md` bridge (§a) when effective. No Claude-style
   `@AGENTS.md` import is needed. If an override excludes it, show the exact marker-block change
   in the effective carrier for approval; preserve all unmarked content.
3. **Global reach:** propose a marker block in the effective global guidance file with absolute brain
   and skill pointers. Show the target, diff and all-workspaces effect; do not write without approval.
   Never copy a private/global bridge into a foreign project to compensate for missing user wiring.
4. **Record:** use the deterministic setup record with carrier, scope, skill path, target version
   and nonce. Preserve a known existing legacy record. Record baseline installation separately
   from `proof: unproven`; do not request a canary or another chat. Optional debug is §a only.

### a4. VS Code adapter (identify the session harness first)

Use `references/vscode.md` for the complete project setup/upgrade and no-Node/no-MCP route.
The optional Node helper stages an explicit file transaction; it does not establish live host proof.

The session target/harness, **not the selected language model**, decides discovery and hook semantics.
Record VS Code, extension and harness versions; a model change is not a new adapter test.
Documentation snapshot: **2026-11-07**. Sources:
[instruction reference](https://code.visualstudio.com/docs/agents/reference/custom-instructions-reference),
[instructions guide](https://code.visualstudio.com/docs/agent-customization/custom-instructions).

1. **Copilot harness:** project `AGENTS.md` or `.github/copilot-instructions.md`; targeted
   `.github/instructions/**/*.instructions.md`. Personal guidance is under `~/.copilot/`.
   Prefer the effective existing project carrier; if a fallback is necessary, propose one
   marker-wrapped bridge in the native carrier, with approval and a removal record.
2. **Local harness:** inspect its instruction settings, including `chat.useAgentsMdFile` and
   `chat.useNestedAgentsMdFiles`. These Local settings do **not** control Copilot or Codex
   discovery. Do not change them silently. Keep prompt-menu enhancement separate from boot wiring
   (`references/command-discovery.md`).
3. **Reach and record:** the same private/global reach gate as §a3 applies. All external writes need
   exact adapter-listed targets, fresh byte-preserving preimages, approved plan and rollback.
   Preserve the actual carrier, skill path and assisted/off selections; no generic second bridge
   or separate RULES marker is required. Keep an existing helper-owned
   `harness/setup/vscode-<harness>.md` (harness = `copilot` or `local`) with the deterministic
   fields in `references/host-setup.md`; otherwise use that reference's new setup record path.
   Keep `wired` levels separate from `proof: unproven`; init/upgrade never request ping/fresh chat.
4. **Hooks are separate evidence.** Do not reuse Claude hook JSON merely because the folder or
   event name looks familiar. The Copilot reference supports camelCase and VS Code-compatible
   PascalCase events; the name selects the payload dialect. Record that dialect, supported sources,
   output contract and timeout. `sessionStart` consumes `additionalContext`; lifecycle availability
   varies by runtime. L4 stays not-configured or declined unless explicitly selected in the approved
   plan; hook/MCP configuration and a smoke-test are optional and never block L1 completion.
   Sources: [VS Code hooks (Preview)](https://code.visualstudio.com/docs/agent-customization/hooks),
   [Copilot hook reference](https://docs.github.com/en/copilot/reference/hooks-reference).
5. **Separate optional mini-spike:** only on an explicit test request, use a synthetic workspace
   to test chosen carrier/override, fresh-chat nonce, command arguments and an optional hook recording only event/tool
   name. Record loaded/menu-rendered/hook-fired separately; no prompt, argument or result capture.
   Static fixtures and documentation do not establish a live-host support claim.

### a5. Optional discovery rule (multi-folder sessions)

Install this only on the user's explicit request; init never offers it unprompted. It works with or
without a user-global brain. Coexistence is partly defined in 1.8.x: a user-global brain serves only
paths with no valid enclosing brain, and a folder brain owns its own tree
(`references/multi-folder.md`). Full arbitration between a global and a folder brain on the same
path stays 2.0; that is the nesting warning above.

The rule carries the core of `references/multi-folder.md` in always-loaded form, for sessions where the
skill is not loaded. It names no brain and no path, so it passes the leak/reach gate, survives folder
moves and covers later brains too.

1. **Target:** the supported adapter's effective user-level, non-synced instruction carrier (Claude
   Code user `CLAUDE.md`, Codex global guidance per §a3). Never a project carrier: an added folder's
   carrier is exactly what hosts do not load. Unknown adapters get the block as user-paste text only.
2. **Transaction:** the same contract as every external write (`references/host-setup.md`). That
   means the exact target, a fresh byte-preserving preimage, the shown diff, approval and rollback.
   Replace an existing block whole; touch nothing outside it.
3. **Record** `discovery: configured` when the block is written, and `discovery: not-configured` when
   it is absent or removed. A missing field means `not-configured`. There is no `declined`, because
   nothing offers the rule: boot, init, upgrade and audit never propose it. The carrier block is
   authoritative over the record.

```
<!-- BEGIN:SYNAPTIC-DISCOVERY -->
## Synaptic brains in session folders
The working directory's brain owns the folder of its `.synaptic/` or of its bridge file. For a file
outside that tree, or under a nested `.synaptic/` inside it, its brain is the nearest enclosing
`.synaptic/BRAIN.md`, walking symlink-resolved paths. Skip one with no `schema_version` or with
`fixture: true` and keep walking up; stop after checking a folder whose `.git` is a file. If a
candidate cannot be read, capture nothing for that file.
Before working in that brain's tree, read its BRAIN.md and follow its capture contract for that tree's
work only. Never write that work into another brain, nor other work into it. With no enclosing brain,
a user-global brain captures it if one is resolved; a project brain never does. With neither, say
once that nothing captured it. If the task does not concern a brain, mention it once and continue.
A brain's capture hooks run only when its folder is the session's primary folder; elsewhere capture
by hand (journal breadcrumbs, /synaptic-consolidate).
<!-- END:SYNAPTIC-DISCOVERY -->
```

The rule is an instruction, like the bridge, not a guarantee. It also depends on the host telling the
agent which folders the session has. Claude Code does; Codex and OpenCode are unverified (repo
`research/multi-folder-workspaces.md`).

### b. Skill install

Prepare the selected immutable package with `references/package-install.md` first. Resolve the
host and project/user scope before selecting a destination; the locations below are choices, not
a command to mirror every carrier. Do not overwrite installed files during package acquisition.

- `.claude/skills/synaptic/` — Claude Code project skill location.
- `.agents/skills/synaptic/` — Codex project skill location; for personal Codex skills the documented
  location is `~/.agents/skills/synaptic/`. Inspect the intended scope before copying.
  [Codex skills, checked 2026-11-07](https://learn.chatgpt.com/docs/build-skills).
- Other hosts: verify the selected harness's supported skill location first; a shared folder name
  alone is not a support claim. Cursor/Gemini remain unverified, not first-class adapters.

Compare the complete selected bundle, retained manifest/source receipt and installed bytes even
when `version:` matches. Only an exact inventory/content match is already present; a missing file,
unknown receipt or modified same-version file is diagnostic; repair requires a separately reviewed delta. Archive current preimages
and apply only the selected carrier through the recoverable procedure in
`references/package-install.md`. Do not prune unrelated or unrecognised user content. An approved
install does not prove loading or lifecycle/tool behaviour; missing proof never blocks L1 or triggers repair.

**Command discoverability (layered floor + per-host stubs).** Full procedure:
`references/command-discovery.md`. Two layers:
- **Layer 1 (universal floor):** the `Commands …` line in the bridge (§a) lists every `/synaptic-*`
  command with a one-line description **derived from each `references/<cmd>.md` `summary:`** — works on
  any host with no menu mechanism; the agent can invoke by name.
- **Layer 2 (per-host `/`-menu stubs):** for hosts with a slash/prompt menu, generate thin **pointer
  files** from the ONE SOT (Claude Code `.claude/commands/synaptic-*.md` with `description:`, at the same
  scope as the skill install — project skill → project stubs, user-level skill → `~/.claude/commands/`; VS Code
  Local `*.prompt.md` (§a4); other harness menus only when documented and verified). **NOT symlinks** (fragile on Windows/OneDrive —
  they break on sync/copy). Each stub carries a provenance line
  `generated-from: synaptic-skill@<engine-version> <sot-hash>`. Body: load the skill's `SKILL.md` first, then
  follow `references/<cmd>.md` (by content). Regenerate selected configured L3 targets only through
  the adapter-listed approved transaction; the user
  maintains only one source.
- **Bootstrap stub:** the install already placed `synaptic-init` at that scope
  (`references/package-install.md` §4). Record it as the bootstrap `synaptic-init` stub; if its
  provenance is stale, refresh only in its approved adapter transaction. Declining an optional step never
  removes it.
- **L3 selection:** menus are optional. Persist `l3: declined | not-configured | configured`;
  declined is terminal until an explicit init request. Keep the bootstrap init stub when declining.
- **Drift + prune (on `/synaptic-upgrade`):** compare configured recorded stubs/version with SOT
  read-only; report differences. Only regenerate/prune adapter-owned targets listed individually
  in the approved plan with fresh preimages and rollback. Uninstall/convert cleanup uses the same
  transaction gate; no unrecognised/user-owned stub or conflict copy is removed automatically.

**Record the wiring.** Use the deterministic record contract in `references/host-setup.md`, retaining
an actual helper-owned legacy path when applicable. A missing legacy host record is baseline;
never search for or invent it. Capture what was deployed: the bridge location + brain
pointer (+ **absolute skill path** for a global brain), the rules target, the hook config, and — because
stubs live **OUTSIDE** the brain and this record is the **only** map to them — the **command-stub set,
the exact placement dir(s), and the generating engine-version** (matching the stub provenance line); on
Claude Code also the boot lines (`boot: claude-md-import | user-import | native | declined | skipped
(reach)`, the file written, the optional debug nonce), installation levels in `wired`, separate
`proof: unproven`, `adapter`, `l3`, `l4`, `canary_offered_minor` and `audit_reported_engine`. Audit
Step 10b reports unproven/limited once per engine, never repairs or requests canary proof. This
documents the setup, is the **re-deploy recipe when you move machines**, and travels in the backup.

### c. Deploy operating rules (idempotent)

When selected, this step exposes approved `harness/conventions.md` and `harness/guardrails.md`
through the existing profile's effective carrier. It never introduces a generic second carrier
or makes a RULES marker mandatory. Missing rule exposure uses SKILL.md's read-only approved-rules
fallback and never triggers setup. Unknown adapters may only provide leak-safe paste text.

**If the full repo and `tools/` are present:** `node tools/deploy.js <project-root> --dry-run` may
preview a supported project AGENTS.md adapter target. Apply only when that exact file is in the
approved plan with fresh byte-preserving preimage and rollback; tool availability is not approval.
Never use this generic AGENTS.md target for another selected VS Code carrier. The manual procedure
below has the same adapter/transaction gate; it is not a fallback around an unsupported adapter.

**Manual fallback (default — no `tools/`):**
1. Read `.synaptic/harness/conventions.md` and `.synaptic/harness/guardrails.md`.
2. **STOP** — if either file still contains `{{placeholder}}` values, do NOT deploy. Inform the
   user: "harness/ contains unfilled placeholders — complete the onboarding interview (/synaptic-init) first."
3. List the adapter's exact effective-carrier target, diff, fresh byte-preserving preimage and
   rollback; obtain approval for that concrete plan before writing. Recheck preimages at apply.
4. Compose a combined rules block from both files.
5. In the adapter-selected carrier (project root `AGENTS.md` only for that selected adapter),
   inspect `<!-- BEGIN:SYNAPTIC-RULES -->`:
   - **Found:** replace the entire BEGIN:SYNAPTIC-RULES … END:SYNAPTIC-RULES block.
   - **Not found:** append the block after the BEGIN:SYNAPTIC block.
   - Never touch content outside the marked block.
6. **Install nothing executable from the brain.** A brain is content, never a code-delivery channel:
   deploy never copies scripts or skills out of `.synaptic/` into host skill folders (the skill
   bundle and the hook commands come from the release, never from the brain). If a legacy
   brain carries `harness/skills/`, leave it in place and tell the user it is inert. (The old
   project-skills feature is parked: `docs/parked/harness-skills.md` in the repo.)

The block written looks like:

```
<!-- BEGIN:SYNAPTIC-RULES -->
<!-- Auto-generated from .synaptic/harness/ — edit the source there, then re-run deploy; edits here are overwritten. -->
## Working Conventions
{content from harness/conventions.md — stripped of YAML frontmatter}

## Guardrails
{content from harness/guardrails.md — stripped of YAML frontmatter}
<!-- END:SYNAPTIC-RULES -->
```

**On reviewed re-deploy:** replace only changed owned blocks listed in the approved plan.
An init/upgrade request does not blindly re-apply every optional feature. Preserve unrelated bytes,
selected profile and assisted/off choices; an unchanged target is a no-op.

### d. Optional L4 capture mechanism (CORE)

The full procedure (layers a0–c, the pinned activity-marker one-liners, per-host support, honesty
rules) is `references/capture-hooks.md`. Read it only for an explicitly selected supported-adapter
L4 plan. Persist `l4: declined | not-configured | configured`; declined is terminal until the user
explicitly re-runs init. Never deploy a Stop hook merely because init/upgrade runs. List exact
hook/settings/MCP targets with fresh byte-preserving preimages, approved diff and rollback before
writing. Unknown adapters write none of them. A failure or missing native proof is diagnostic only;
leave the verified L1 baseline successful and use assisted capture. Do not retry implicitly or
ask for ping/fresh-chat proof.

### e. Cursor shim (optional)

The presence of `.cursor/` alone authorises no writes and identifies no supported adapter. Cursor
remains an unknown adapter here: only offer this snippet for the user's identified carrier after
the leak/reach gate; never create `.cursor/rules/synaptic.mdc` automatically:

```
This project has a Synaptic brain. See AGENTS.md (BEGIN:SYNAPTIC block) for instructions.
Read `.synaptic/BRAIN.md` at session start. Commands: /synaptic-init /synaptic-consolidate /synaptic-ingest /synaptic-audit /synaptic-maintain /synaptic-handover (routine: /synaptic-upgrade)
```

### f. Cross-agent sync

External rule-sync tools may read skill directories according to their own configuration; their
presence proves neither wiring nor loading. Do not run sync or modify their configuration during
init/upgrade without a separately selected supported-adapter plan covering every external target.

---

## Adopt existing docs as a node store

For a folder of curated docs that should be linted in place, not absorbed by a brain (a shared
library, a handbook, a docs folder another owner maintains). The result is a node store
(`references/contract.md` §8): it is checked, never booted.

1. **Add the manifest to the hub.** The folder's `INDEX.md` gets frontmatter: `synaptic: store`, a
   `description`, `links: markdown` (or `both`) when the docs use `[text](path.md)` links, `exclude:`
   for payload folders that are not nodes, and `evidence_levels:` only if the nodes will carry
   `evidence`. The hub must link every node, directly or through a cluster `_index.md`.
2. **Add frontmatter to each node** (`references/contract.md` §1): `description`, `type`, `status`,
   `updated`, `tags`, plus `evidence` at its floor where it applies. Files stay where they are. Node
   filenames must be kebab-case and unique by name across the folder; `README.md`, `INDEX.md` and
   `_index.md` are MOC files, never nodes.
3. **Run the check:** `node <synaptic>/tools/check.js <folder>`. Expect ``N nodes in store `<folder>` ``
   and no errors. The tools ship with the Synaptic repository or release package, not with this skill
   bundle: pin a release and call it by path from the folder owner's own checks.

Nothing else: no `BRAIN.md`, no harness, no rules block, no `BEGIN:SYNAPTIC` bridge, no capture. **Do
not add a `BRAIN.md`**, not even an empty one to make the check pass. A store is inherited by every
repository that merges it, so a `BRAIN.md` there would be a second boot brain wherever the folder
lands; `check.js` reports a folder that has both as an ERROR. A `BRAIN.md` with an empty
`knowledge/INDEX.md` also passes while checking none of the docs (`Nodes: 0`).
