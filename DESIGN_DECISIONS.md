# DESIGN_DECISIONS.md

Decisions resolved in the 2026-06-30 design review (grill session). These refine
`SPEC.md` / `ARCHITECTURE.md` and constrain the injection fixes (T7/T8) and the
prompt-store work (T9+). Listed most-foundational first.

## D1 — Post-injection window behavior (fixes current T8 code)
**Decision:** Split behavior by injection result.
- **Success:** Quick window stays hidden; save draft to Recents; focus rests in target app.
- **Failure** (activate/paste error): re-show Quick window so the error banner is visible.

**Change:** In `src/main/injection.ts`, remove the unconditional `showQuickWindow()` at
the end of the success path; only re-show on the error branches.

## D2 — Accessibility permission: copy-only is a separate, non-restoring branch
**Decision:** Detect Accessibility up front; treat "not granted" as a first-class,
non-destructive outcome — not a paste failure.
- Check `systemPreferences.isTrustedAccessibilityClient(false)` at the top of `inject()`.
- **Not granted:** write text to clipboard, **skip** activate/paste/restore entirely,
  return `{ ok: true, mode: 'copy-only' }`. Renderer shows *"Copied — paste manually (⌘V).
  Grant Accessibility to auto-paste."* with a button calling `isTrustedAccessibilityClient(true)`
  to trigger the system prompt.
- **Only the granted path** stashes + restores the clipboard. Copy-only must NOT restore
  (the prompt text staying on the clipboard is the feature).
- **Surfacing:** explain on first run; trigger the actual system prompt lazily on first
  inject attempt.

**Change:** Add permission check + fork in `inject()`; add a `mode` field to `InjectionResult`;
renderer handles the copy-only status.

## D3 — Injection timing / race hardening (granted path)
**Decision:** Trade a little latency for correctness.
- **Frontmost-verification guard:** before paste, re-query frontmost and confirm it matches
  `capturedAppName`. On mismatch, abort to copy-only rather than paste blind into the wrong
  app (wrong-app paste is a data-leak-shaped failure).
- **Restore delay:** bump from 150ms → ~300ms before restoring the clipboard. Window is
  already hidden (D1), so the wait is imperceptible.
- **Tunable:** treat all magic-number delays as settings-tunable later (settings store).

**Change:** Add frontmost re-query in `inject()`; raise restore delay; route delays through
settings when the settings store lands.

## D4 — Prompt identity (T9)
**Decision:** Path-as-id; all durable per-prompt state lives in **frontmatter**; no uuids.
- `title`, `tags[]`, `pinned`, `created`, `updated` stay in YAML frontmatter, so they survive
  external rename/move automatically.
- Recents key on `content + timestamp` (rename-proof). Only ephemeral UI selection is keyed
  by path; losing it on rename is a non-event.
- External rename = delete+create, accepted. No app-specific uuid in `.md` files (preserves
  portability — a core value prop).

## D5 — File-watcher feedback loop (T9–T12)
**Decision:** Suppress self-writes; dirty buffer wins.
- **Self-write suppression:** on app write of path `P`, record expected mtime/hash; drop
  watcher events for `P` that match a recent self-write. Debounce watcher events ~150–200ms.
  Do not globally pause the watcher during writes.
- **Conflict rule:** never auto-clobber a dirty buffer. If the open prompt changes on disk
  and the buffer is **clean**, silently reload the disk version. If **dirty**, keep the user's
  text and show a quiet "changed on disk" indicator.

## D6 — Recents: storage, retention, NFR scope
**Decision:** App-data storage, count-capped, with the privacy NFR scoped to library prompts.
- **Location:** app data (electron-store/JSON) — scratches are a different class from curated
  library prompts; keep them out of the portable folder and the search index.
- **NFR resolution:** scope the `SPEC.md` privacy promise ("content stays in the user's folder")
  explicitly to **library prompts**. Add a visible **"Clear Recents"** action and a settings
  note that scratches are retained locally.
- **Retention:** count-capped at ~50, pruned oldest-first.
- **Capture trigger:** on window-hide and on inject; dedupe identical consecutive content
  (not per-keystroke).
