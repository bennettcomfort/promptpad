# ARCHITECTURE.md

## Purpose
Technical design for PromptPad. Source of truth for product behavior is `SPEC.md`; this document chooses the stack, component boundaries, data flow, and injection mechanism.

## System Overview
PromptPad is a menu-bar–first Electron app with a single **main process** that owns all privileged work (lifecycle, tray, global shortcut, filesystem, settings, and text injection) and two **renderer windows** (Quick window and Library window) that own UI only. Renderers never touch the filesystem or OS APIs directly; they talk to the main process through a typed, allow-listed IPC bridge exposed via a preload script.

Prompts are plain `.md` files in a user-chosen folder. The main process reads/writes those files, parses YAML frontmatter, maintains an in-memory index for search, and watches the folder for external edits. Injection is performed entirely with macOS-native `osascript` (AppleScript via System Events) — no native compiled modules.

## Architecture Diagram
```mermaid
flowchart TD
    subgraph OS[macOS]
        HK[Global Shortcut ⌥⌘Space]
        FS[(Prompt folder: *.md)]
        SE[System Events / osascript]
        TARGET[Focused app e.g. Cursor]
    end

    subgraph Main[Electron Main Process]
        TRAY[Tray / menu-bar controller]
        SHORT[Shortcut manager]
        INJ[Injection service]
        STORE[Prompt store + index]
        WATCH[File watcher]
        CFG[Settings store]
        LOG[Logger]
    end

    subgraph Renderers[Renderer Windows]
        QW[Quick window\neditor + picker]
        LW[Library window\nfolders + tags]
    end

    HK --> SHORT --> QW
    QW -- IPC --> STORE
    LW -- IPC --> STORE
    STORE <--> FS
    WATCH --> FS
    WATCH --> STORE
    QW -- "inject(text)" --> INJ
    LW -- "inject(text)" --> INJ
    INJ --> SE --> TARGET
    QW -- IPC --> CFG
    TRAY --> QW
    TRAY --> LW
```

## Tech Stack
| Layer | Choice | Reason | Alternatives Considered |
|---|---|---|---|
| Runtime/shell | Electron (latest stable) | Cross-platform-capable desktop shell; user preference | Tauri (lighter, but Rust + less mature macOS injection story), native Swift (rejected earlier) |
| Language | TypeScript | Type-safe IPC contracts and fewer runtime bugs | Plain JS |
| Build/tooling | Vite + Electron Forge | Fast HMR, standard Electron packaging | electron-builder directly, Webpack |
| UI framework | React 18 + TypeScript | Mature ecosystem, easy CodeMirror integration, agent-friendly | Svelte (lighter bundle), Solid |
| Editor | CodeMirror 6 | Lightweight, plain-text source of truth, Obsidian-style live preview + lazy fenced-code highlighting | Monaco (heavy), Milkdown/TipTap (ProseMirror; WYSIWYG but diverges from raw .md) |
| Markdown/frontmatter | `gray-matter` + CM6 markdown extensions | Parse/serialize YAML frontmatter cleanly | Manual parsing, `front-matter` |
| Search | Fuse.js | Small, dependency-free fuzzy search over the index | MiniSearch, custom |
| File watching | chokidar | Reliable cross-platform FS watching for external edits | `fs.watch` (flaky) |
| Settings | electron-store | Simple persisted JSON config | Custom JSON file |
| Injection | `osascript` (AppleScript / System Events) via `child_process` | No native build step; standard reliable macOS paste/keystroke method | nut.js / robotjs (native modules, per-Electron rebuilds, heavier) |
| Logging | electron-log | Local rotating log file for failures | console only |
| Packaging | Electron Forge → `.dmg`; codesign + notarize later | Standard distribution | Manual |

## Major Components
| Component | Responsibility | Inputs | Outputs |
|---|---|---|---|
| Tray controller | Menu-bar icon, menu (open Quick/Library, settings, launch-at-login, quit) | User clicks | Window show/hide, app commands |
| Shortcut manager | Register/unregister global hotkey; detect conflicts | Settings (hotkey) | "open quick window" events |
| Quick window (renderer) | Fast editor + fuzzy picker; trigger inject | Keystrokes, index data | Draft text, inject/save requests |
| Library window (renderer) | Browse folders/tags, edit, organize, pin | Index data | CRUD requests |
| Prompt store + index | Read/write `.md`, parse frontmatter, hold in-memory index, run search | File contents, queries | Prompt list, search results |
| File watcher | Detect external changes, debounce, refresh index | FS events | Index updates → renderers |
| Injection service | Capture prior frontmost app, set clipboard, paste/keystroke, restore clipboard | Text, method | Injected text into target app |
| Settings store | Persist hotkey, theme, inject method, storage root, launch-at-login | UI changes | Config values |
| Logger | Record injection/file errors | Events | Log file |

## Data Model
| Entity | Fields | Relationships | Notes |
|---|---|---|---|
| Prompt | `id` (relative file path), `title`, `tags[]`, `pinned`, `created`, `updated`, `body` (markdown) | Belongs to a Folder (directory) | Persisted as a `.md` file with YAML frontmatter; `id`/path is canonical |
| Folder | `path`, `name` | Contains Prompts and subfolders | Real directory under storage root |
| Recent draft | `content`, `timestamp` | None | Stored in app data (electron-store/JSON), not in the library folder |
| Settings | `hotkey`, `theme`, `injectMethod`, `storageRoot`, `launchAtLogin` | None | electron-store |

Example prompt file:
```markdown
---
title: Refactor for readability
tags: [refactor, review]
pinned: true
created: 2026-06-29T10:00:00Z
updated: 2026-06-29T10:00:00Z
---
Review this code and suggest readability improvements...
```

## API Design (IPC contracts, not HTTP)
All calls are typed and exposed to renderers through `contextBridge` in preload. No direct Node access in renderers.
| Channel | Direction | Purpose | Payload → Result |
|---|---|---|---|
| `prompts:list` | renderer→main | Get full index | `{}` → `Prompt[]` |
| `prompts:search` | renderer→main | Fuzzy search | `{ query }` → `Prompt[]` |
| `prompts:get` | renderer→main | Load one prompt body | `{ id }` → `Prompt` |
| `prompts:save` | renderer→main | Create/update `.md` | `{ id?, title, tags, body, folder }` → `Prompt` |
| `prompts:delete` | renderer→main | Delete file | `{ id }` → `ok` |
| `recents:list` / `recents:add` | renderer→main | Manage scratch drafts | draft data |
| `inject` | renderer→main | Inject text into prior app | `{ text, method? }` → `{ status }` |
| `settings:get` / `settings:set` | renderer→main | Read/update config | settings object |
| `index:changed` | main→renderer | Push index updates from watcher | `Prompt[]` |
| `window:hide` | renderer→main | Dismiss quick window | `{}` |

## State Management
- **Source of truth:** the `.md` files on disk; the main process holds the authoritative in-memory index built from them.
- **Renderer state:** ephemeral UI state only (current draft, search query, selection) via React state / a small store (Zustand). Renderers request data via IPC and subscribe to `index:changed`.
- **Cache/invalidation:** index rebuilt incrementally on watcher events (debounced ~150ms). Atomic writes (write temp file, rename) prevent partial reads.

## Authentication / Authorization
Not applicable — single-user local app, no accounts, no server. "Authorization" reduces to macOS permissions (Accessibility for injection; file access to the chosen folder).

## Injection Mechanism (detail)
Primary (paste method):
1. On hotkey, **before** showing the Quick window, the main process records the current frontmost app via `osascript` (`System Events` → first process whose `frontmost` is true).
2. On inject: read & stash current clipboard; set clipboard to the prompt text (Electron `clipboard`).
3. Hide the Quick window so focus returns to the recorded target app; re-activate the target app via `osascript` if needed.
4. `osascript` → `tell application "System Events" to keystroke "v" using command down`.
5. After a short delay, restore the original clipboard contents.

Fallback (keystroke typing): `osascript` `keystroke <text>` (typed character-by-character) for targets that ignore ⌘V. Selectable in settings or auto-engaged on paste failure.

Permission handling: if Accessibility is not granted, skip steps 3–5, leave text on the clipboard, and surface copy-only status with a link to System Settings.

## Security Considerations
- Secrets management: none required; no API keys, no network.
- Renderer hardening: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`; only allow-listed IPC channels via preload.
- Input validation: validate IPC payloads and constrain file paths to within the storage root (prevent path traversal).
- Data access control: app only reads/writes inside the user-chosen folder + its own app-data dir.
- Clipboard hygiene: restore prior clipboard after injection; never persist clipboard or prompt content off-device.
- `osascript` calls use fixed scripts; the only variable data (text) is passed via the clipboard, not interpolated into the script string (avoids AppleScript injection).

## Performance Considerations
- Quick window kept pre-created and hidden so show is ~instant (≤300ms target); show/hide instead of create/destroy.
- CodeMirror code highlighting lazy-loaded per language/fence.
- File watching debounced; index updates incremental.
- Bundle kept lean (CM6 over Monaco); defer Library window creation until first opened.

## Reliability / Failure Modes
| Failure | Impact | Mitigation |
|---|---|---|
| Accessibility denied | Injection unavailable | Copy-only mode + clear guidance |
| Target app closed before paste | Paste misfires | Detect missing target; leave text on clipboard, notify |
| `osascript` paste fails | Text not inserted | Auto-offer keystroke fallback |
| Storage folder unmounted (iCloud) | Reads/writes fail | Detect, block writes, prompt to reconnect/re-point |
| Partial file write | Corrupt prompt | Atomic write (temp + rename) |
| External edit race | Stale index | chokidar refresh + atomic reads |
| Hotkey already registered | No trigger | Detect on register, prompt for alternative |

## Observability
| Signal | Tooling | Notes |
|---|---|---|
| Logs | electron-log | Rotating local file; injection + FS errors |
| Metrics | none (v1) | Personal tool; optional later |
| Traces | none | N/A |
| Alerts | in-app status/toasts | Surface failures to the user directly |

## Deployment Architecture
- Local desktop only; no servers/CI required for v1.
- Build `.dmg` via Electron Forge. Code signing + notarization needed for distribution but optional while personal (run locally / self-signed).
- Updates: manual reinstall for v1; `electron-updater` is a later option if distributed.

## Tradeoffs
| Decision | Tradeoff | Why Acceptable |
|---|---|---|
| Electron over Tauri/native | Larger footprint | Matches user preference; mitigated by lean deps + show/hide reuse |
| `osascript` over native module | Spawns a process per injection; macOS-only | No native build/rebuild pain; reliable; macOS-first anyway |
| CodeMirror over WYSIWYG | Live preview is styled-source, not full WYSIWYG | Keeps raw `.md` as source of truth; lighter; fits prompts-with-code |
| File-based over DB | Search/index built in memory | Portability + ownership + free folder sync outweigh it for personal scale |
| React over Svelte | Slightly larger bundle | Ecosystem + agent-implementability |

## Assumptions
- Assumption: `osascript` keystroke/paste via System Events remains the supported macOS approach on the targeted OS versions (14/15+).
- Assumption: prompt library size stays in the hundreds–low thousands, so in-memory indexing is ample.
- Assumption: a single hidden, reused Quick window meets the latency target.

## Open Technical Questions
- [ ] React vs Svelte final call (recommended: React; revisit if bundle size becomes a concern).
- [ ] Recents storage: electron-store vs a small JSON/SQLite file — pick during implementation.
- [ ] Re-activating the target app: rely on window hide returning focus, or explicitly `activate` via `osascript`? Validate with a focus test across Cursor/VS Code/Terminal/browser.
- [ ] Whether to pre-warm the Library window or lazy-create it.
