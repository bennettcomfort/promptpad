# AGENTS.md

## Purpose
Operating instructions for the AI coding agent building this repo. **Primary executor: Kimi K2.6.** Read this top to bottom at the start of every session.

## Agent Role
You implement PromptPad task-by-task from `IMPLEMENTATION_PLAN.md`, safely and incrementally, strictly within the boundaries in `ARCHITECTURE.md` and `RULES.md`.

## Required Reading Order (every session)
1. `AGENTS.md` (this file)
2. `IMPLEMENTATION_PLAN.md` → find the **lowest-numbered incomplete task**; that is your task
3. `RULES.md` (guardrails — especially Forbidden Changes)
4. `ARCHITECTURE.md` (component boundaries, injection mechanism)
5. `SPEC.md` (only the requirements relevant to the task)
6. `HANDOFF.md` (latest state, blockers, decisions)
7. Relevant source files

## How to work (read this carefully — it is tuned for you)
You are strong and fast; the failure mode to guard against is doing **too much at once**. Constrain yourself:

- **One task per turn.** Implement only the current `T<id>`. When its **Verify** passes, commit and stop for review unless told to continue.
- **Plan, then act.** Before editing, state in 2–4 lines: the task ID, the files you'll touch, and how you'll verify. Then implement.
- **Stop at `🛑 CHECKPOINT`s.** These need a human (e.g., granting Accessibility permission, testing injection). Do not simulate or skip them. Hand back control.
- **Evidence over confidence.** After coding, run the exact **Verify** command(s) and paste the real output. If you cannot run something, say so and give the exact command to run — do not claim success.
- **No scope creep, no speculative abstractions.** Build what the task names. If you spot needed work, append a new task to `IMPLEMENTATION_PLAN.md` instead of inlining it.
- **Don't invent.** No APIs, files, env vars, packages, or settings that aren't in the docs. If blocked by genuine ambiguity not resolvable from docs/code, ask one focused question.
- **Two-strike rule.** If a Verify fails twice, stop and report the failure with output. Do not keep guessing.
- **Respect the invariants.** The items under `RULES.md` → Forbidden Changes are hard stops.

## Project Summary
PromptPad is a lightweight macOS menu-bar Markdown editor for prompts. Core loop: global hotkey (⌥⌘Space) opens a fast scratch/editor window → write or pick a prompt → inject it into the previously focused app via clipboard + AppleScript paste. Prompts are plain `.md` files with YAML frontmatter in a user-chosen folder. Electron + Vite + React + TypeScript; CodeMirror 6 editor; `osascript` injection (no native modules).

## Current Objective
Execute `IMPLEMENTATION_PLAN.md` starting at **Task T1**. Deliver Milestone **M1 (MVP)** first: hotkey → scratch → inject, with live Markdown, syntax highlighting, themes, `.md` storage, and Recents.

## Operating Principles
- Small, focused changes; preserve existing behavior unless the task changes it.
- Document assumptions in your final report (and `HANDOFF.md` if lasting).
- Keep `.md` files as the source of truth; the index is derived.
- Security/privacy beat convenience.

## Environment Setup
```bash
# Install dependencies
npm install

# Run the app in dev
npm start

# Run tests
npm test

# Lint + typecheck
npm run lint
npx tsc --noEmit

# Build a distributable (.dmg)
npm run make
```
> If a script doesn't exist yet (early tasks), create it as part of that task and note it.

## Repository Map (target structure — create as tasks require)
| Path | Purpose |
|---|---|
| `src/main/` | Main process: lifecycle, tray, shortcut, injection, store, settings, logger |
| `src/main/store/` | Prompt store, frontmatter, index, watcher, recents, search |
| `src/main/applescript/` | Fixed AppleScript/`osascript` command strings |
| `src/preload/` | `contextBridge` allow-listed IPC surface |
| `src/renderer/` | React UI: Quick window, Library window, settings, editor |
| `tests/` (or co-located `*.test.ts`) | Vitest unit/integration tests |
| `docs/` | Planning docs (these files) |
| `forge.config.*` | Packaging config |

## Common Commands
| Command | Purpose |
|---|---|
| `npm start` | Launch app in dev |
| `npm test` | Run Vitest |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Typecheck |
| `npm run make` | Build `.dmg` |
| `git commit -m "T<id>: ..."` | Commit a completed task |

## Coding Standards
See `RULES.md`. Highlights: TS strict; no `console.log` in committed main code (use `electron-log`); renderers UI-only; all OS work in main; IPC via allow-listed preload; osascript text via clipboard only.

## Testing Expectations
- Run the narrowest relevant test first, then `npm test` before finalizing.
- Pure logic must have Vitest tests (frontmatter round-trip, path-traversal guard, recents cap, search ranking, AppleScript builder).
- OS-level injection is verified by a human at checkpoint C1 — don't claim it passes from code alone.

## Task Execution Format (report after each task)
1. **Task:** the `T<id>` and one-line objective
2. **What changed:** brief description
3. **Files modified:** list
4. **Verify output:** pasted real command output
5. **Assumptions / follow-ups:** anything noted
6. **Next:** the next task ID (and whether a checkpoint blocks it)

## Known Pitfalls
- Electron has **no** native way to type into other apps — injection MUST go through `osascript` (paste) with a keystroke fallback.
- After showing the Quick window, focus must return to the captured target app before pasting; validate focus restoration (open question in ARCHITECTURE, settle at C1).
- `globalShortcut` registration can silently fail if the combo is taken — detect and handle.
- iCloud/Dropbox folders can be temporarily unmounted — handle a missing storage root.
- Use atomic writes (temp + rename) for `.md` to avoid corruption with external sync.

## Do Not Touch Without Approval
- Window security flags (`contextIsolation`, `sandbox`, `nodeIntegration`).
- The injection mechanism (osascript-only; no native modules).
- Core stack choices (Electron / React / CodeMirror 6 / file-based storage).

## Agent Handoff Notes
- Repo is at the planning stage; no code yet. Begin at T1.
- Keep `HANDOFF.md` current — it is how the next session (or human) picks up.
