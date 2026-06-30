# HANDOFF.md

## Purpose
Clean transfer of context to the next agent/human (primary next executor: Kimi K2.6).

## Handoff Summary
T1–T6 completed. CM6 editor with live Markdown, code highlighting (js/ts/py/json), and light/dark themes following system appearance. Global shortcut ⌥⌘Space captures frontmost app. Next: T7 injection service.

## Current Status
| Area | Status | Notes |
|---|---|---|
| Product | Defined | PromptPad: macOS menu-bar Markdown prompt editor with injection |
| Design / Planning | Complete | All 6 planning docs written |
| Backend (Electron main) | M1 in progress | T4 done; T5 (CM6 editor) next |
| Frontend (renderer) | M1 in progress | T5 (CM6 editor) next |
| Tests | Not started | Vitest planned; first tests at T7/T10 |
| Deployment | Not started | `.dmg` via Electron Forge at T16 |

## What Was Completed
- Brainstormed and wrote `IDEAS.md` (problem, MVP, differentiators, constraints, decisions).
- Wrote `SPEC.md` (16 functional requirements + acceptance criteria, flows, edge/error states).
- Wrote `ARCHITECTURE.md` (Electron + React + CM6 stack, process model, osascript injection, data model, tradeoffs).
- Wrote `IMPLEMENTATION_PLAN.md` (17 tasks across M0–M3, verify gates, 3 checkpoints), tuned for Kimi K2.6.
- Wrote `RULES.md` and `AGENTS.md` (guardrails + agent operating contract).

## What Is In Progress
- T7: Injection service — frontmost capture + clipboard paste via osascript.

## What Remains
- Implement T1–T11 (M0 + M1 MVP), then T12–T14 (M2 library/search), then T15–T17 (settings/packaging/hardening). T-variables (M4) later.

## Important Decisions Made
| Decision | Reason | Date |
|---|---|---|
| Electron + Vite + React + TypeScript | User preference; ecosystem; later cross-platform | 2026-06-29 |
| CodeMirror 6 editor | Lightweight, plain-text source of truth, live preview + lazy code highlight | 2026-06-29 |
| `osascript` injection, no native modules | Reliable macOS paste/keystroke without native build pain | 2026-06-29 |
| Plain `.md` files + YAML frontmatter storage | Portable, git-friendly, free folder-based sync | 2026-06-29 |
| Two windows (Quick + Library) | Fast path vs. organizing path | 2026-06-29 |
| Auto-saved Recents | Never lose a scratch | 2026-06-29 |
| Default hotkey ⌥⌘Space (configurable) | Avoids Spotlight/Raycast defaults | 2026-06-29 |
| macOS 14+ baseline | Newest APIs; personal tool | 2026-06-29 |
| Variables deferred to P2 | Keep MVP lean | 2026-06-29 |

## Known Issues / Bugs
| Issue | Severity | Reproduction | Suggested Fix |
|---|---|---|---|
| None yet | — | — | — |

## Blockers
- None. Note: checkpoint **C1** will require a human to grant Accessibility permission and run the injection test matrix.

## Environment Notes
- macOS 14+, Node ≥20, Xcode command line tools, git. No secrets or env vars required for core features. No network needed.

## Files Changed Recently
| File | Change Summary | Reason |
|---|---|---|
| `src/main/index.ts` | Rewritten | Menu-bar lifecycle: no dock, tray, hidden window |
| `src/main/tray.ts` | Created | Tray controller with Open/Settings/Quit menu |
| `src/main/windows.ts` | Created | Window manager: create hidden, show/hide/toggle |
| `assets/trayIconTemplate.svg` | Created | macOS template tray icon |
| `src/preload/preload.ts` | Renamed | Was `index.ts`; aligns with build output filename |
| `src/main/index.ts` | Modified | Security flags: contextIsolation, nodeIntegration, sandbox |
| `src/renderer/index.html` | Modified | Tightened CSP |

## Tests Run
| Command | Result | Notes |
|---|---|---|
| `npm run lint` | ✅ Pass | ESLint clean |
| `npx tsc --noEmit` | ✅ Pass | Strict TS clean |
| `npm start` | ✅ Pass | App launches; window starts hidden; tray created |
| `window.require` check | ✅ undefined | Node access blocked in renderer |
| `window.api` check | ✅ object | contextBridge surface present |
| Window visible on launch | ✅ false | Hidden-by-default confirmed |

## Recommended Next Steps
1. **T7**: Implement injection service (clipboard stash/restore, osascript paste, Vitest tests).
2. Then **T8**: Wire core loop (IPC inject + window:hide channels).
3. Stop at **🛑 CHECKPOINT C1** after T8 for injection testing.

## Context for Next Agent
- You are Kimi K2.6. Read `AGENTS.md` first; it constrains you to one task at a time with evidence-based verification. The biggest risk is doing too much at once — don't. Build M1 before anything else.
