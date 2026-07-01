# SPEC.md

## Purpose
Define what PromptPad must do, for whom, and how success is measured. Source of truth: `IDEAS.md`. Architecture/tech detail is deferred to `ARCHITECTURE.md`.

## Product Summary
PromptPad is a lightweight macOS menu-bar app for writing Markdown prompts and injecting them into the app you're currently using. A global hotkey opens a fast scratch/quick-pick window; you write or select a prompt and inject it (clipboard + auto-paste) into the previously focused app. A separate library window manages saved prompts as plain `.md` files with folders and tags.

## Goals
- Make "draft or grab a prompt → it's in my coding tool" near-instant and keyboard-driven.
- Provide a clean, distraction-free Markdown editing experience (live render, syntax highlighting, themes).
- Store prompts as portable plain `.md` files the user fully owns.
- Stay lightweight and stay out of the way (menu-bar–first).

## Non-Goals
- Not a general note-taking app (no daily notes, backlinks, wiki).
- No built-in account/cloud sync (folder-based iCloud/Dropbox is the user's choice).
- No Windows/Linux build for v1 (architecture should not preclude it).
- No team/sharing/collaboration features in v1.
- Variable-filling templates are out of scope for the MVP (planned P2).
- No AI generation of prompts inside the app for v1.

## Target Users / Personas
| Persona | Needs | Pain Points | Success Criteria |
|---|---|---|---|
| Prompt-writing developer (primary = the author) | Fast capture, fast reuse, fast injection into coding tools | Retyping prompts, scattered scratch files, manual copy/paste friction | Can draft and inject a prompt in seconds without leaving the keyboard |

## User Stories
- As a developer, I want a global hotkey that opens a scratch window, so that I can write a prompt without hunting for the app.
- As a developer, I want to inject the current prompt into the app I was just using, so that I don't have to copy and paste manually.
- As a developer, I want my prompts rendered as clean Markdown with highlighted code, so that they're readable while I write.
- As a developer, I want to save a prompt to a library with folders and tags, so that I can find and reuse it later. (P1)
- As a developer, I want to fuzzy-search saved prompts from a quick picker and inject the chosen one, so that reuse is instant. (P1)
- As a developer, I want my scratch drafts kept automatically, so that I never lose something I typed quickly. 
- As a developer, I want light/dark themes, so that the app matches my environment.

## Functional Requirements
| ID | Requirement | Priority | Acceptance Criteria |
|---|---|---:|---|
| FR-001 | Global hotkey opens the quick window | P0 | Pressing the configured hotkey (default ⌥⌘Space) from any app shows the quick window focused and ready for input within ~300ms |
| FR-002 | Live Markdown rendering | P0 | Headings, bold/italic, lists, links, and code blocks render as the user types in the editor |
| FR-003 | Code-block syntax highlighting | P0 | Fenced code blocks are highlighted by language; unknown/no language falls back to plain monospace |
| FR-004 | Light/dark themes | P0 | User can switch theme; app also follows system appearance by default |
| FR-005 | Inject into last focused app | P0 | A single action sets the clipboard to the prompt text, restores focus to the previously frontmost app, verifies that app is actually frontmost before pasting (aborts to copy-only on mismatch — D3), pastes (⌘V), then restores the prior clipboard after ~300ms. On success the Quick window stays hidden and focus rests in the target app; on failure the window re-shows with an error (D1) |
| FR-006 | Keystroke-typing fallback | P0 | If paste fails or is disabled for the target, the app can type the text via synthesized keystrokes; user can choose the method in settings |
| FR-007 | Plain `.md` file storage | P0 | Saved prompts are individual `.md` files in a user-chosen root folder; tags/metadata stored as YAML frontmatter; folders map to real subdirectories |
| FR-008 | Choose/change storage folder | P0 | User can pick the prompt root folder on first run and change it later; existing files are read in place |
| FR-009 | Auto-saved scratch drafts ("Recents") | P0 | Scratch content is captured on inject and on window-hide (deduped, not per-keystroke), retained in a Recents list capped at 50 (oldest pruned), stored in app data; a draft can be promoted (saved) into the library, discarded, or cleared in bulk via "Clear Recents" (D6) |
| FR-010 | Menu-bar presence | P0 | App lives in the macOS menu bar with quick access to open windows, settings, and quit; optional launch-at-login |
| FR-011 | Settings: hotkey, theme, inject method, storage folder | P0 | All four are configurable and persist across restarts |
| FR-012 | Library window | P1 | A separate window lists saved prompts with folder tree and tag filter; opening it does not block the quick window |
| FR-013 | Fuzzy search / quick-picker | P1 | From the quick window, typing filters saved prompts by title/tags/content; Enter injects the selected prompt |
| FR-014 | Favorites / pinning | P1 | User can pin prompts; pinned items appear at the top of the picker |
| FR-015 | Inject button in editor | P1 | The editor window has an explicit inject action in addition to the global picker path |
| FR-016 | Variable templates | P2 | Prompts may contain placeholders; injecting prompts the user to fill them via a form before injection |

## Non-Functional Requirements
| Category | Requirement |
|---|---|
| Performance | Quick window appears in ≤300ms from hotkey; typing latency imperceptible; cold launch ≤2s |
| Footprint | Lightweight: minimal idle CPU; modest memory for an Electron app; small menu-bar footprint |
| Security | No network calls required for core features; no telemetry without explicit opt-in |
| Privacy | **Library prompt** content stays local in the user's chosen folder; clipboard is restored after a successful paste-mode injection; never persist clipboard contents elsewhere. Scratch **Recents** are retained locally in app data (a different class from library prompts) and are user-clearable via "Clear Recents" — this is the one deliberate exception to "content only lives in the chosen folder" (D6). In copy-only mode the prior clipboard is intentionally **not** restored, because the prompt text must remain on the clipboard for manual paste (D2). |
| Accessibility | Requires macOS Accessibility permission for injection; degrade gracefully (copy-only) if not granted |
| Reliability | Injection restores prior focus and clipboard even on partial failure; file writes are atomic to avoid corruption |
| Compatibility | Minimum macOS 14 (Sonoma); target current macOS (14/15+) |
| Observability | Local, user-readable log for injection failures and file errors |

## User Flows

### Flow 1: Scratch and inject (core MVP loop)
1. User is in their coding tool (e.g., Cursor) and presses ⌥⌘Space.
2. Quick window appears, focused, empty (or with last draft).
3. User types a prompt in Markdown; it renders live.
4. User presses the inject shortcut.
5. App restores focus to Cursor, pastes the prompt, restores the prior clipboard.
6. Quick window dismisses; the draft is kept in Recents.

### Flow 2: Save a prompt to the library (P1)
1. In the quick window or library, user chooses "Save".
2. User provides a title (defaults from first line), optional folder, optional tags.
3. App writes a `.md` file with YAML frontmatter into the chosen folder.

### Flow 3: Reuse via quick-picker (P1)
1. User presses the hotkey, then starts typing to search.
2. List filters by title/tags/content; pinned items first.
3. User selects a prompt and presses Enter to inject it into the last focused app.

### Flow 4: First run / setup
1. On first launch, app asks for the prompt storage folder (suggests a default).
2. App requests Accessibility permission and explains why; if denied, runs in copy-only mode.
3. App registers the default hotkey; if it conflicts, prompts the user to choose another.

## Data Requirements
- **Prompt file:** UTF-8 `.md` file. Optional YAML frontmatter: `title`, `tags` (list), `pinned` (bool), `created`, `updated`. Body is Markdown.
- **Folders:** real subdirectories under the storage root represent organizational folders.
- **Recents:** lightweight local record of recent scratch drafts (content + timestamp), stored in app data, separate from the library.
- **Settings:** hotkey, theme, inject method, storage root path, launch-at-login — stored in app config.
- **Import/export:** none needed beyond the files themselves (they are already portable).

## Integrations
| Service / API | Purpose | Auth Method | Risks |
|---|---|---|---|
| macOS Accessibility / input synthesis | Paste/keystroke injection into other apps | System permission | Permission denial; app-specific paste quirks |
| macOS global shortcut registration | Trigger quick window | OS API | Hotkey conflicts with other apps |
| Local filesystem | Read/write prompt `.md` files | OS file access | Folder moved/deleted; sync conflicts from iCloud/Dropbox |

## Permissions / Roles
| Role | Capabilities | Restrictions |
|---|---|---|
| Single local user | Full read/write of own prompts; configure all settings | None (single-user local app) |

## Edge Cases
- Hotkey conflicts with another app → detect and prompt for an alternative.
- Accessibility permission denied → fall back to copy-only; surface a clear status.
- Target app ignores ⌘V (e.g., a non-standard text field) → offer keystroke-typing fallback.
- Previously focused app closed before injection → no-op with a clear message; clipboard still set so user can paste manually.
- Clipboard held non-text content (image/files) → save and restore it after injection without corruption.
- Storage folder missing/unwritable (e.g., unmounted iCloud) → warn, prevent silent data loss, allow re-pointing.
- Duplicate prompt titles → allowed; filenames de-duplicated automatically.
- External edits to `.md` files while app runs → detect and refresh the library view.
- Very large prompt → injection still works; warn if paste is slow.

## Error States
| Scenario | Expected Behavior | User Message |
|---|---|---|
| Accessibility not granted | Switch to copy-only mode; leave prompt text on the clipboard and do **not** restore the prior clipboard (D2) | "Copied — paste manually (⌘V). Grant Accessibility to auto-paste." |
| Target app not frontmost at paste time | Abort the ⌘V keystroke and fall back to copy-only rather than paste into the wrong app (D3) | "Couldn't confirm the target app — prompt copied to clipboard, paste manually." |
| Injection paste fails | Offer keystroke fallback | "Couldn't paste into the app. Try keystroke typing, or paste manually." |
| Storage folder unavailable | Block writes, keep data safe | "Your prompt folder isn't available. Reconnect it or choose a new folder." |
| File write fails | Abort save, keep draft | "Couldn't save this prompt. Your draft is still in Recents." |
| Hotkey registration fails | Prompt for new hotkey | "That shortcut is taken. Pick another." |

## Success Metrics
| Metric | Target | How Measured |
|---|---|---|
| Time from hotkey to ready window | ≤300ms | Manual/automated timing |
| Injection success rate across common coding tools | High across Cursor, VS Code, Terminal, browser chat | Manual test matrix |
| Daily usage by the author | Used daily, replaces scratch files | Self-report |
| Lost scratches | Zero (Recents retains all) | Verification of Recents behavior |

## Assumptions
- Assumption: common target apps accept standard ⌘V paste; keystroke fallback covers the rest.
- Assumption: one global hotkey for the quick window suffices for MVP; library has its own in-window search rather than a second global hotkey at first.
- Assumption: "Recents" auto-save is the chosen draft behavior (recommended over fully ephemeral) to avoid losing quick scratches.

## Open Questions
- [ ] Final app name (PromptPad is a placeholder).
- [x] Exact Recents retention — **resolved: count cap of 50, oldest pruned first** (D6).
- [x] Should injection auto-dismiss the quick window — **resolved: yes on success (stays hidden); re-shows only on failure** (D1).
- [x] Native injection approach — **resolved: AppleScript/`osascript`** (see `ARCHITECTURE.md`).

## Spec Approval Checklist
- [x] Goals are clear
- [x] Non-goals are defined
- [x] Requirements are testable
- [x] Edge cases are listed
- [x] Security/privacy concerns are documented
