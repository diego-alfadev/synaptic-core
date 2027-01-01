# Capture once, resume from the journal

Use the native journal unless you want a separate, local Engram history. In either case,
resume from `journal/_current.md`. The current handoff is readable with no tool, database or
account. Engram is optional, not a second capture instruction.

## Choose one route

- **Standalone CORE:** write the breadcrumb or boundary directly using the
  [capture contract](../../standalone/synaptic/references/capture-hooks.md). No Node or Engram.
- **Source checkout, Node 18+:** use the command below **instead of** the direct edit. With
  no flags it writes only the journal. Add `--engram /absolute/path/to/engram /absolute/private/dir`
  to the same command to opt into Engram. No install, automatic selection or host changes.

The choice belongs to one brain: write the command in that brain's own `BRAIN.md`, next to its
breadcrumb rule. The shipped template doesn't mention it, so other brains carry no extra text.

Keep the existing cadence: don't repeat a touched-files hook. Supply only a short semantic
decision or handoff for **one** brain. Never pass chat, prompts, diffs, secrets or another
brain's paths. The tool validates shape, not truth, attribution or redaction. The Engram CLI
receives content in local process arguments; use native capture if that visibility is unsafe.

```sh
# Both examples use the native provider. Use the same date and content on retry.
printf '%s\n' '{"date":"2026-01-02","text":"Keep the index local"}' |
  node tools/memory-log.js /work/demo/.synaptic append
printf '%s\n' '{"date":"2026-01-02","goal":"Ship search","discoveries":"Missing index","accomplished":"Added fallback","nextSteps":"Test offline","files":"src/search.js"}' |
  node tools/memory-log.js /work/demo/.synaptic boundary
```

Input is one UTF-8 JSON object (≤8 KiB), exactly the keys shown. Each value is one nonempty
trimmed string (≤240 UTF-16 units); use a calendar date and inline file pointers. An entry
goes to Log immediately. A boundary adds Goal and Next-Steps at the top of Resume Anchor,
Discoveries at the top of Watch List, and dated Accomplished with Files in Log. Read the
newest anchor first. Matching lines in the same section are reused; a complete existing
handoff is a no-op, not a request to export earlier native notes.

## If Engram is selected

Use a trusted local executable and an **existing, dedicated private directory outside the
brain**, not a shared home, synced folder or running service. On POSIX it must be yours with
no group/other access (e.g. 0700); on Windows restrict the ACL yourself. Keep the same
directory and brain path. Each canonical brain path selects its own `synaptic-…` project and
subdirectory. Don't reuse a path for a different brain with the same provider directory.

The foreground adapter uses Engram 3.7.2's `save --project … --scope project --topic …`
with isolated HOME and ENGRAM_DATA_DIR, no inherited credentials or cloud settings.
One topic per dated semantic record makes a lost acknowledgement retryable. The result
includes the project, confirmed delivery count for this call and remaining pending count.
Engram preserves delivered observations; the adapter never expires or promotes them.
It is not a wiki, a backup of arbitrary file edits or a replacement for consolidation.

| Exit | What to do |
|---|---|
| 0 | Journal saved, already present or unchanged. Native mode never drains the queue; `pendingMarkers` flags existing retry work. |
| 2 | Journal is safe; the provider's copy is not complete. **Do not write again by hand.** `REPLAY_REQUIRED`: fix what `reason` names and replay. `RECONCILE_MARKERS`: see damaged records below. `CHECK_JOURNAL`: the entry is in, but a later step failed or the file changed; look at it. |
| 1 | Nothing was saved. Fix invalid input or an unsafe path, or retry a busy journal. If it still fails, write the line directly. |

`overBudget: true` means the journal passed its 80-line budget. The entry is saved all the same:
consolidate soon. Nothing is trimmed for you.

```sh
node tools/memory-log.js /work/demo/.synaptic replay --engram /opt/bin/engram /private/memory
```

A capture commits Markdown before invoking Engram. Pending lines carry temporary
`<!-- ml:… -->` comments, not promotion fields. Leave them and their text intact. Replay
(or the next opted-in capture) sends only marked records in Log order, stopping at the first
unconfirmed save. Each call to Engram has a five-second timeout. Acknowledgement removes
only the matching comments. Unmarked material is never bulk-imported. No background retries.
Other captures can write while a delivery is running. The entry is saved before delivery starts,
so if a slow command is interrupted, look in the journal before writing the entry again.
Deleting a provider loses its separate history, not the current journal; replay isn't a rebuild.

- **Moved or edited pending records:** `invalidMarkers` counts records that no longer match
  their digest or this brain's path. They are never forwarded, and they stop neither new entries
  nor other deliveries. Restore the original text or path and replay, or remove the comment to
  give up the provider's copy. Digests catch accidental changes, not malicious authorship;
  inspect untrusted journals before opting in.
- **Several writers:** captures wait for each other for up to three seconds. The lock and the
  temporary file live in `journal/_activity/`, which git ignores. A lock left by a killed
  process is taken over after 30 seconds.
- **Hooks and editors don't use that lock.** A single entry is appended, so it overwrites
  nobody. A boundary or an acknowledgement rewrites the file: it starts again if the file
  changed, and on macOS and Linux recovers a hook line that lands during the replacement.
  On Windows that line can still be lost, and so can an editor's save at the same instant.

Run `node tests/memory-log.test.js` for synthetic checks and a POSIX fake transport.
Set `SYNAPTIC_TEST_ENGRAM` to an absolute executable to also test real isolated save,
replay and search. This checkout-only tool adds no write method to Cortex MCP.
