# IDEAS.md

## Purpose
Capture the core idea and product direction before formalizing into a spec.

## Project / App Name
**PromptPad** (working name)

## One-Sentence Idea
A lightweight macOS menu-bar Markdown editor for writing prompts and injecting them straight into coding tools via a global hotkey.

## Product Category
Desktop app (macOS), built with Electron. Menu-bar–first utility with a global hotkey and optional library window.

## Problem
Prompts for coding agents (Cursor, VS Code, terminals, chat tools) get retyped, lost in scratch files, or scattered across notes apps. There's no fast, dedicated, good-looking place to draft a prompt and get it into the tool you're using without copy/paste friction.

## Target Users
The author, first — a developer who writes prompts daily and wants a personal, fast, keyboard-driven tool. Not built for distribution initially; design should not preclude sharing later.

## Core Value Proposition
The fastest path from "I want to write/grab a prompt" to "it's now in my coding tool." A global hotkey opens a live Markdown scratch/editor window; write or pick a prompt; inject it into whatever app was focused.

## Core Loop
Global hotkey → live scratch/editor window appears → write or pick a prompt → one key injects it into the last focused app → window dismisses.

## MVP

### Must Have
- Global hotkey opens an always-ready scratch/editor window
- Live Markdown rendering while typing
- Code-block syntax highlighting (prompts often contain code)
- Light/dark themes; minimal, distraction-free chrome
- One-key "inject into last focused app" (clipboard + auto-paste, with keystroke-typing fallback)
- Prompts saved as plain `.md` files in a user-chosen folder

### Nice to Have (P1, close behind)
- Saved library with folders + tags
- Fuzzy search / Spotlight-style quick-picker
- Favorites / pinning
- Inject button inside the editor window (in addition to the global picker)

### Not Yet (P2+)
- Variable-filling templates (placeholders like `{language}` filled via a form before injection)
- Built-in account-based cloud sync (folder-based iCloud/Dropbox covers this for free)
- Cross-platform (Windows/Linux) port
- Sharing / distribution polish

## Feature Candidates
| Feature | Description | Must-Have? | Risks / Unknowns |
|---|---|---|---|
| Global hotkey window | System-wide shortcut opens scratch/editor | Yes | Hotkey conflicts; focus/restore behavior |
| Live Markdown rendering | Rendered MD as you type | Yes | Editor library choice; performance feel |
| Syntax highlighting | Highlight code blocks by language | Yes | Bundle size |
| Themes | Light/dark + clean typography | Yes | — |
| Inject into other apps | Copy + auto-paste into frontmost app | Yes | Electron can't type into other apps natively; needs native helper / AppleScript |
| Clipboard restore | Restore prior clipboard after inject | Yes | Edge cases with non-text clipboard |
| Plain `.md` storage | Each prompt is a real file | Yes | Tag/metadata model in frontmatter |
| Folders + tags | Organize the library | No (P1) | Index/search design |
| Quick-picker search | Fuzzy search saved prompts | No (P1) | — |
| Variable templates | Fill placeholders before inject | No (P2) | UX for variable forms |

## Differentiators
- Purpose-built for **prompts for coding agents**, not a general notes app.
- **Inject, don't copy** — removes the manual paste step.
- Lightweight, menu-bar–first, keyboard-driven; feels instant.
- Plain-Markdown, file-based storage: portable, git-friendly, editable anywhere, syncs via any folder service.

## Inspiration / References
- Raycast / Spotlight (global quick-picker UX)
- TextExpander / espanso (text injection concept)
- Obsidian / iA Writer (clean Markdown editing, file-based storage)

## Constraints
- **Platform:** macOS first; Electron chosen (eases a later cross-platform port).
- **Permissions:** requires macOS Accessibility permission for injection (accepted).
- **Injection mechanism:** Electron cannot type into other apps directly — needs a native helper (e.g., nut.js/robotjs) or AppleScript via `osascript`. Primary method: set clipboard → synthesize `Cmd+V` → restore clipboard. Fallback: direct keystroke typing.
- **Storage:** plain `.md` files in a user-chosen folder; tags/metadata in YAML frontmatter; folders = real directories. No hidden database (optional in-memory/cached index for search).
- **Sync:** none built-in; point the storage folder at iCloud/Dropbox if desired.
- **Scope discipline:** personal tool — avoid over-building; keep it lightweight.

## Assumptions
- Assumption: target apps accept standard paste (`Cmd+V`); for apps that don't, keystroke-typing fallback applies.
- Assumption: a single global hotkey for the scratch window is enough for MVP (picker hotkey can come with the library in P1).
- Assumption: macOS version targets are recent enough to support the chosen Electron + native helper stack (to confirm in SPEC).

## Open Questions
- [ ] Final app name (PromptPad is a placeholder).
- [ ] Minimum supported macOS version.
- [ ] Native injection approach: bundled native module (nut.js/robotjs) vs AppleScript `osascript` — decide in ARCHITECTURE.
- [ ] Should the scratch window and the library be one window or two?
- [ ] Default global hotkey, and how to handle conflicts.
- [ ] Does a scratch draft auto-save to the library, or stay ephemeral until saved?

## Decision Log
| Date | Decision | Reason |
|---|---|---|
| 2026-06-29 | Electron over native Swift | User preference; eases later cross-platform port |
| 2026-06-29 | Plain `.md` file storage over DB | Portable, git-friendly, true to a Markdown editor, free folder-based sync |
| 2026-06-29 | Clipboard+auto-paste as primary injection | Most reliable cross-app method on macOS |
| 2026-06-29 | Defer variable templates to P2 | User not yet using variables; keep MVP lean |
| 2026-06-29 | Menu-bar–first app shape | Best fit for lightweight scratch-and-inject core |

## Recommended Next Step
Convert this into `SPEC.md`: concrete features, UX flows, file format, injection behavior, and acceptance criteria for the MVP.
