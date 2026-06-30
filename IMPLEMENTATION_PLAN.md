# IMPLEMENTATION_PLAN.md

> Executor: **Kimi K2.6** (agentic coding model). This plan is written for autonomous execution. See "How to use this plan (agent contract)" before starting Task T1.

## How to use this plan (agent contract)
Read this section fully before writing any code. It is tuned for how an agentic coding model should work here.

1. **Do exactly one task at a time, in order.** Each task is atomic and ends with a **Verify** block. Do not start the next task until the current Verify passes.
2. **Stop at every `🛑 CHECKPOINT`.** These require a human action (e.g., granting macOS permission) or human review. Do not proceed past a checkpoint on your own.
3. **Show evidence, not claims.** After each task, run the exact command(s) in **Verify** and paste the real output. Never report "done" without command output proving it.
4. **No scope creep.** Build only what the current task names. Defer anything else to its own task. If you discover missing work, add a new task at the end rather than inlining it.
5. **Follow the architecture.** Stack and boundaries are fixed in `ARCHITECTURE.md` — Electron + Vite + React + TypeScript, CodeMirror 6, `osascript` injection, file-based storage. Do not substitute libraries without a `🛑 CHECKPOINT`.
6. **Security invariants (never violate):** renderers run with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`; all main↔renderer traffic goes through allow-listed IPC in the preload; file paths are constrained within the storage root; text is passed to `osascript` via the clipboard, never string-interpolated into AppleScript.
7. **Commit after each passing task** using the message format `T<id>: <summary>`. Keep diffs small.
8. **If a Verify fails twice, stop and report** the failure with output instead of guessing further.
9. **Definition of Done per task** = code written + Verify output pasted + committed.

## Implementation Strategy
Vertical slices toward the MVP core loop (hotkey → scratch → inject) as early as possible, then storage, then the library (P1). Foundation first (must compile and launch), then the riskiest piece (injection) early so its unknowns surface before more UI is built. Tests accompany logic tasks (Vitest for pure logic, manual matrix for OS-level injection). Each milestone ends in a runnable app.

## Assumptions
- macOS 14+ dev machine with Xcode command line tools, Node LTS (≥20), and git installed.
- Network access available for `npm install`.
- The human operator can grant Accessibility permission when prompted (T9 checkpoint).
- Library size is small (hundreds of files); in-memory index is sufficient.

## Milestones
| Milestone | Outcome | Dependencies | Status |
|---|---|---|---|
| M0 | Repo scaffolds, app launches to an empty hidden window + tray | — | Not Started |
| M1 (MVP) | Hotkey opens scratch editor; inject into last app; live MD + highlight + themes; `.md` save; Recents | M0 | Not Started |
| M2 (P1) | Library window, folders + tags, fuzzy quick-picker, favorites | M1 | Not Started |
| M3 | Packaging (.dmg), settings polish, hardening, test pass | M1 (M2 optional) | Not Started |
| M4 (P2, later) | Variable templates | M2 | Not Started |

## Dependency Order
```mermaid
graph TD
    M0[M0 Foundation] --> INJ[Injection service]
    M0 --> ED[Editor + themes]
    INJ --> LOOP[Core loop: hotkey→scratch→inject]
    ED --> LOOP
    LOOP --> STORE[File storage + Recents]
    STORE --> LIB[M2 Library + search]
    STORE --> PKG[M3 Packaging + hardening]
    LIB --> VAR[M4 Variables]
```

---

## Phase 0 — Foundation (M0)

### Task T1: Scaffold Electron + Vite + React + TS project
- Objective: A buildable Electron app skeleton that launches.
- Files: `package.json`, `forge.config.*`, `vite.*.config.ts`, `tsconfig.json`, `src/main/index.ts`, `src/preload/index.ts`, `src/renderer/` (React entry), `.gitignore`.
- Steps:
  1. Initialize with the Electron Forge **Vite + TypeScript** template (e.g., `npm init electron-app@latest . -- --template=vite-typescript`).
  2. Add React + types; wire a minimal `App.tsx` rendering the text "PromptPad".
  3. Ensure TypeScript strict mode is on.
- Verify:
  - `npm run lint` exits 0 (add eslint if template lacks it).
  - `npm start` launches a window showing "PromptPad"; capture a screenshot or paste console confirming window creation.
- Test plan: none (scaffold).
- Rollback: delete repo contents, restart task.

### Task T2: Harden window security defaults
- Objective: Enforce the security invariants globally.
- Files: `src/main/index.ts`, `src/preload/index.ts`.
- Steps:
  1. Create `BrowserWindow` with `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
  2. Expose a typed `window.api` via `contextBridge` in preload with **no** channels yet (empty allow-list object).
- Verify: from renderer devtools, `window.require` is `undefined` and `window.api` exists; paste console output.

### Task T3: Menu-bar (Tray) + hidden-by-default lifecycle
- Objective: App lives in the menu bar; main window starts hidden and reused.
- Files: `src/main/tray.ts`, `src/main/windows.ts`, `src/main/index.ts`.
- Steps:
  1. Add a `Tray` with a template icon and a menu: "Open PromptPad", "Settings" (stub), "Quit".
  2. Create the Quick window once, hidden, with `show: false`; "Open" shows it; closing hides (not destroys).
  3. Hide the Dock icon (`app.dock.hide()`) so it's menu-bar–only.
- Verify: `npm start` shows a tray icon and no Dock icon; tray "Open" toggles the window; "Quit" exits. Paste a screenshot.

🛑 CHECKPOINT C0 — Human confirms the app launches as a menu-bar app before continuing.

---

## Phase 1 — Core loop (M1)

### Task T4: Global shortcut opens the Quick window
- Objective: Pressing ⌥⌘Space shows + focuses the Quick window from anywhere.
- Files: `src/main/shortcut.ts`, `src/main/index.ts`.
- Steps:
  1. Register `globalShortcut` `Alt+Command+Space` (default; will become configurable in T15).
  2. On trigger: record the current frontmost app (see T7 helper; stub a TODO if T7 not done — order T7 before wiring capture), show + focus the Quick window.
  3. Detect registration failure and log it.
- Verify: with another app focused, press ⌥⌘Space → window appears focused within ~300ms. Paste timing note + screenshot.

### Task T5: CodeMirror 6 editor with live Markdown preview
- Objective: The Quick window hosts a CM6 editor that renders Markdown live.
- Files: `src/renderer/components/Editor.tsx`, related CM6 setup.
- Steps:
  1. Install CM6 (`@codemirror/state`, `@codemirror/view`, `@codemirror/lang-markdown`, `@codemirror/language`, theme deps).
  2. Configure markdown language + an Obsidian-style live-preview styling (headings, bold/italic, lists, links visibly styled in-source).
  3. Bind editor content to renderer state.
- Verify: typing `# Hello **world**` renders a styled heading and bold; paste screenshot.
- Test plan: Vitest unit for any pure formatting helpers.

### Task T6: Code-block syntax highlighting + themes
- Objective: Fenced code highlights by language; light/dark themes follow system.
- Files: `Editor.tsx`, `src/renderer/theme.ts`.
- Steps:
  1. Add lazy-loaded language highlighting for fenced code (start with js/ts/python/bash/json).
  2. Implement light + dark CM6 themes; follow `nativeTheme` and allow manual override (setting added in T15).
- Verify: a ```python fenced block is colored; toggling system appearance switches theme; paste screenshots of both.

### Task T7: Injection service — frontmost capture + clipboard paste
- Objective: Inject given text into the previously focused app via clipboard + AppleScript paste, restoring the clipboard.
- Files: `src/main/injection.ts`, `src/main/applescript/` (script strings).
- Steps:
  1. `getFrontmostApp()` via `osascript` (`System Events` → first process whose `frontmost` is true). Call this when the hotkey fires (wire into T4).
  2. `inject(text)`: stash `clipboard.readText()`/`readImage()`; `clipboard.writeText(text)`; hide Quick window; `activate` the captured target app via `osascript`; run `tell application "System Events" to keystroke "v" using command down`; after ~120ms restore the original clipboard.
  3. Text is **only** placed on the clipboard — never interpolated into the AppleScript string.
- Verify: unit-test the script-builder produces fixed scripts with no text interpolation (Vitest). Functional test deferred to C1.
- Test plan: Vitest for script construction + clipboard stash/restore logic (mock clipboard).

### Task T8: Wire the core loop (hotkey → scratch → inject)
- Objective: End-to-end MVP loop works.
- Files: `src/preload/index.ts` (add `inject`, `window:hide` channels), `Editor.tsx`, `src/main/index.ts`.
- Steps:
  1. Add allow-listed IPC `inject` and `window:hide`.
  2. Add an inject shortcut/button in the Quick window that sends current text to `inject`.
  3. After inject, hide the window.
- Verify: build passes; IPC roundtrip logs success. Full OS test at C1.

🛑 CHECKPOINT C1 — Human grants Accessibility permission and tests injection into Cursor, VS Code, Terminal, and a browser chat box. Record pass/fail per app in `HANDOFF.md`.

### Task T9: Accessibility permission UX + copy-only fallback
- Objective: Detect missing permission; degrade to copy-only with clear guidance; offer keystroke fallback on paste failure.
- Files: `src/main/injection.ts`, a small renderer status/toast component, `src/main/permissions.ts`.
- Steps:
  1. Check Accessibility trust (`systemPreferences.isTrustedAccessibilityClient(false)`).
  2. If untrusted: skip paste, leave text on clipboard, show "copied — grant access" message linking to System Settings.
  3. Add per-character keystroke-typing fallback (`keystroke <text>`) selectable/auto on paste failure.
- Verify: with permission revoked, inject shows copy-only message and clipboard contains the text; paste screenshot.

### Task T10: File storage — read/write `.md` with frontmatter
- Objective: Save/load prompts as `.md` files with YAML frontmatter inside a storage root.
- Files: `src/main/store/prompts.ts`, `src/main/store/frontmatter.ts`, IPC additions.
- Steps:
  1. On first run, pick a storage root (dialog); persist it (electron-store). Default suggested path.
  2. `savePrompt({id?,title,tags,body,folder})` writes atomically (temp + rename) with `gray-matter` frontmatter; `listPrompts()`/`getPrompt(id)` read them; `id` = path relative to root.
  3. Constrain all paths within the root (reject traversal).
- Verify: Vitest unit tests for frontmatter round-trip and path-traversal rejection; integration test writes then reads a file in a temp dir. Paste test output.
- Test plan: Vitest unit + integration (temp dir).

### Task T11: Recents (auto-saved scratch drafts)
- Objective: Every scratch session is retained and promotable to the library.
- Files: `src/main/store/recents.ts`, renderer Recents list, IPC.
- Steps:
  1. On inject or window-hide with non-empty content, append `{content, timestamp}` to Recents (electron-store/JSON), capped (e.g., last 50).
  2. Renderer can list Recents, reopen one into the editor, promote (save via T10), or discard.
- Verify: Vitest for add/cap/list logic; manual: scratch → inject → reopen from Recents. Paste output.

🛑 CHECKPOINT C2 — Human confirms MVP (M1) is usable daily. Update `HANDOFF.md` with status before M2.

---

## Phase 2 — Library + search (M2, P1)

### Task T12: Library window (folders + tags view)
- Objective: Separate, lazily-created window listing saved prompts with a folder tree and tag filter.
- Files: `src/main/windows.ts`, `src/renderer/library/*`.
- Steps: build the window; read index from main; render folder tree (directories) + tag filter; open a prompt into an editor; edit/save/delete.
- Verify: create prompts in 2 folders with tags; library shows tree + filters by tag; paste screenshot.

### Task T13: In-memory index + chokidar watcher
- Objective: Authoritative in-memory index; refresh on external edits.
- Files: `src/main/store/index.ts`, `src/main/store/watcher.ts`.
- Steps: build index on launch; watch root with chokidar (debounced ~150ms); push `index:changed` to renderers.
- Verify: edit a `.md` externally → library updates without restart; Vitest for index build. Paste output.

### Task T14: Fuzzy quick-picker (Fuse.js)
- Objective: Type in the Quick window to fuzzy-search saved prompts; Enter injects the selected one; pinned first.
- Files: `src/renderer/QuickPicker.tsx`, `src/main/store/search.ts`.
- Steps: Fuse.js over title/tags/body; result list with keyboard nav; Enter → `inject`; add favorites/pin (frontmatter `pinned`).
- Verify: search returns expected prompt; Enter injects it; pinned sorts to top. Paste screenshot.

---

## Phase 3 — Settings, packaging, hardening (M3)

### Task T15: Settings (hotkey, theme, inject method, storage root, launch-at-login)
- Objective: All settings configurable and persisted; hotkey conflicts handled.
- Files: `src/renderer/settings/*`, `src/main/settings.ts`, hotkey re-register.
- Verify: change each setting; restart; values persist; bad hotkey prompts for another. Paste output.

### Task T16: Packaging to signed `.dmg`
- Objective: Produce an installable build.
- Files: `forge.config.*`.
- Steps: configure maker for `.dmg`; document codesign/notarize steps (optional while personal); produce a local build.
- Verify: `npm run make` outputs a `.dmg` that installs and launches. Paste output path.

### Task T17: Test pass + logging
- Objective: Green test suite + electron-log wired for injection/FS errors.
- Files: tests across modules, `src/main/logger.ts`.
- Verify: `npm test` green; trigger a forced injection failure → entry appears in the log file. Paste output.

---

## Testing Plan
| Test Type | Scope | Tooling | Required Before Release? |
|---|---|---|---|
| Unit | frontmatter round-trip, path-traversal guard, recents cap, search ranking, AppleScript builder | Vitest | Yes |
| Integration | file save→read in temp dir; index build + watcher | Vitest | Yes |
| Manual matrix | injection into Cursor / VS Code / Terminal / browser chat; permission-denied path | Human (C1) | Yes |
| E2E (optional) | launch + hotkey + window show | Playwright for Electron | No (nice to have) |
| Security | renderer isolation, IPC allow-list, no text in AppleScript strings | Manual review + unit | Yes |

## Migration Plan
None — greenfield, no existing data. Prompt files are forward-compatible Markdown; frontmatter fields are additive.

## Release Plan
- [ ] M1 feature-complete (T1–T11) and used daily (C2)
- [ ] Unit + integration tests green (T17)
- [ ] Injection matrix passes (C1)
- [ ] `HANDOFF.md` updated
- [ ] `.dmg` builds and installs (T16)
- [ ] (If distributing) code-signed + notarized

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Injection unreliable in some apps | Med | High | Early C1 matrix; keystroke fallback (T9); copy-only mode |
| Focus not restored after hiding window | Med | High | Explicit `activate` of captured app (T7); validate at C1 |
| Hotkey conflicts | Med | Med | Detect + reconfigure (T4/T15) |
| iCloud/Dropbox sync conflicts on `.md` | Low | Med | Atomic writes; watcher refresh; warn on missing root |
| Electron bundle bloat / slow window | Low | Med | CM6 over Monaco; reuse hidden window; lazy Library |
| Agent scope creep across tasks | Med | Med | One-task-at-a-time + Verify gates + checkpoints |

## Open Questions
- [ ] Final app name (placeholder: PromptPad).
- [ ] Recents cap value (default 50) — confirm at T11.
- [ ] Pre-warm Library window or lazy-create (default lazy) — confirm at T12.
- [ ] React vs Svelte (default React per ARCHITECTURE) — locked unless a checkpoint revisits it.
