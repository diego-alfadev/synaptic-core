# For managers and POs — what you actually do with an AI Brain

*What this is: the non-technical path. What a delivery manager or product owner actually does with a Synaptic brain, and a minimal way to use one that does not assume you run a developer's agent harness. The file-based profile needs an assistant with permitted access; optional integrations have their own setup.*

For what runs automatically and what needs an explicit action, see [how it works](../HOW-IT-WORKS.md).

Most of the Synaptic docs talk to a developer with an agent-driven coding setup. This page does not. If you are a manager or a PO, this is what the brain does **for you**, and how to use it with nothing more than a chat assistant.

## What is it, in one line

An **AI Brain** is a folder of plain text files that holds your team's working knowledge — decisions, who owns what, where things live, open threads — in a form an AI assistant can read and answer from. It is not a platform. It is files.

## What you actually do with it

| You want to… | What happens |
|---|---|
| **Onboard a new joiner** | Hand them the brain. They (or their assistant) get a **day-1 handover brief** — project summary, who owns what, key decisions, where things live, open threads — without booking hours of your time. |
| **Cover a key person on leave** | Before they go, capture and verify the knowledge needed for coverage. The covering colleague asks the brain *"who signs off releases?"* and gets the answer — no waiting for the person to come back. |
| **Reduce the knowledge tax** | Less time reconstructing context after a gap, less documentation drift, less risk that knowledge lives only in one person's head. This depends on useful capture and curation in the selected working mode. |

## Why it fits low-friction teams

- **Open file format** — Synaptic is MIT licensed. Your assistant and any chosen integrations retain their own costs and access requirements.
- **A file-based starting point** — an existing permitted assistant can use the brain; tool installation and organisational approval depend on your environment.
- **Visible data and access choices** — files can be inspected directly. What the assistant reads, sends or shares depends on its host and your policies; plain text alone does not establish compliance.

## The vacation-handover value — the one to remember

The clearest payoff is the **vacation / key-person handover**. When someone goes on leave, the covering person reads the brain and gets productive without the owner in the room. Out comes a one-page brief like:

> *Owns the release-gating pipeline and the Q3 migration. Key decisions: the risk lead signs off releases before the Friday cutoff. Where things live: the gating runbook, the two active repos. Open threads: the migration verify phase is not yet done.*

That brief is built **from the files the team already captured** — not written from scratch when the person leaves. That is the knowledge tax, paid down.

## Copy-paste prompts you can use today

No slash commands or coding terms needed. Once your assistant can see the brain folder (or an exported single-file copy), ask in plain English:

- **Retrieve a decision:** *"Read `BRAIN.md`, follow the index, and summarize what we decided about the release gate (cite the file)."*
- **Record a decision after a meeting:** *"Save this decision to the brain: the risk lead now signs off releases before Friday noon, and update the index."*
- **Generate a day-1 handover brief:** *"Write a day-1 handover brief strictly from the brain files: summary, owners, key decisions, where things live, and open threads. Flag anything marked stale."*

## A minimal way to use it — no developer setup

You do **not** need a coding agent, hooks, or any installation. If you have a plain chat assistant (browser Copilot chat, ChatGPT, or a desktop assistant), choose the option that matches your access:

0. **Get a brain folder.**
   - **Option A — Ask a colleague to share a `.synaptic/` folder (easiest for browser chat).** Folders starting with a dot are hidden by default: press `Cmd + Shift + .` on macOS Finder or enable *Show hidden items* in Windows Explorer. If uploading a folder to web chat is awkward, ask a developer to export a single readable Markdown file with `node tools/export.js path/to/.synaptic brain-export.md` and upload that file instead.
   - **Option B — Starting on your own in a desktop assistant with local folder access.** Paste the no-terminal prompt from the [README Quickstart](../README.md#quickstart) and accept the **10-minute guided walkthrough**: it asks about one thing you own, saves it as a note, retrieves it back in plain language, and turns it into your first starter handover brief.
1. **Point your assistant at the brain.** Open or share the `.synaptic/` folder (or the exported Markdown file) and tell the assistant to read `BRAIN.md`. That is the "install" — no tooling.
2. **Ask a question to retrieve.** Use the retrieve prompt above. The assistant reads the brain's map of contents and answers with the source file.
3. **Ask it to write something down to capture.** Use the save prompt above. On local folder access, the assistant writes the note straight into the brain; in read-only browser uploads, download or paste the new note back into your shared folder.

That is it: point, ask to retrieve, ask to capture.

## Honest limits

So you know what to expect:

- **Browser-only chat cannot fetch or unpack release packages** — if your assistant has no local folder access, it cannot run `tar.gz` / `SHA256SUMS` verification or write files directly to your disk. Use Option A above.
- **Capture is manual on this minimal path** — you have to *ask* the assistant to write things down; there is no automatic capture without a developer's harness.
- **No fast semantic search** — the assistant navigates the brain's index by hand, not by an AI search engine.

But the brain still **exists, captures, and answers** — with nothing installed beyond sharing a folder. Everything above works on the plain files, no code required.

---

**Related:**
- [Where the data goes](./concepts/local-vs-remote-boundary.md) — the governance answer for a regulated enterprise client: no new egress, auditable by inspection
- [Reach](./concepts/reach.md) — one brain that can follow a person across all their folders, and the leak rule that keeps it safe
- Back to the [README](../README.md) · the [concepts index](./concepts/_index.md)
