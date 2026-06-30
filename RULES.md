# RULES.md

## Purpose
Non-negotiable rules and guardrails for anyone (human or AI) working in this repo.

## Golden Rules
- Do exactly the task at hand. Do not change unrelated files.
- Prefer small, reviewable diffs over large rewrites.
- Do not remove existing functionality without explicit approval.
- Security, privacy, and data integrity beat convenience — always.
- When uncertain, write the assumption down (in your final report and, if lasting, in `HANDOFF.md`) before implementing.
- Evidence over claims: never say something works without pasting the command output that proves it.

## Code Style
| Area | Rule |
|---|---|
| Language | TypeScript, `strict` mode on. No `any` except at clearly-marked boundaries with a comment. |
| Formatting | Prettier defaults; ESLint must pass. Do not hand-format around the formatter. |
| Naming | `camelCase` vars/functions, `PascalCase` types/components, `SCREAMING_SNAKE` consts. IPC channels `domain:action` (e.g., `prompts:save`). |
| Comments | Explain *why*, not the obvious *what*. Comment every AppleScript/`osascript` call. |
| Error handling | No silent catches. Surface user-facing failures via the status/toast layer and log them. |
| Logging | Use `electron-log`, never `console.log` in committed main-process code. |

## Architecture Rules (enforced — see ARCHITECTURE.md)
- Renderers do UI only. All filesystem, OS, clipboard, and `osascript` work happens in the **main process**.
- All main↔renderer communication goes through **allow-listed IPC channels** exposed in the preload via `contextBridge`. No new channel without adding it to the typed allow-list.
- Renderer windows MUST use `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- File access is constrained to the user-chosen storage root + the app-data dir. Reject path traversal.
- Prompt text is passed to `osascript` **only via the clipboard**, never string-interpolated into an AppleScript command.
- `.md` files on disk are the source of truth; the in-memory index is derived and disposable.
- Do not swap a core library (Electron, React, CodeMirror 6, osascript injection, file-based storage) without a `🛑 CHECKPOINT` and human sign-off.

## Security Rules
- Never commit secrets, keys, tokens, or certificates.
- No network calls in core features; nothing leaves the device. Any future network feature requires explicit approval.
- Validate all IPC payloads in the main process.
- Never persist clipboard contents or prompt bodies outside the user's folder + app data.
- Do not log prompt contents at info level.

## Dependency Rules
- Prefer maintained, popular, well-documented packages; avoid deps for trivial utilities.
- No native compiled modules for injection (osascript only) — this is a deliberate constraint.
- Record why any non-trivial dependency was added (commit body or `HANDOFF.md`).

## Testing Rules
- Add/update tests for changed behavior. Pure logic (frontmatter, path guard, recents cap, search ranking, AppleScript builder) MUST have Vitest tests.
- Do not mark a task done with failing or skipped tests unless the skip is documented.
- OS-level injection is validated via the manual matrix at checkpoint C1, not unit tests.

## Git / Commit Rules
| Action | Rule |
|---|---|
| Branch naming | `feat/Txx-short-name`, `fix/short-name`, `chore/short-name` |
| Commit messages | `T<id>: <imperative summary>` for plan tasks; conventional style otherwise. One logical change per commit. |
| Commit cadence | Commit after each passing plan task (after its Verify). |
| Review | Human reviews at each `🛑 CHECKPOINT`. |

## AI Agent Rules
- Read `AGENTS.md`, `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, and this file before coding.
- Confirm the current task ID and its acceptance criteria before editing.
- One task at a time. Stop at every `🛑 CHECKPOINT`.
- Make minimal diffs; prefer editing existing files over inventing new patterns.
- Never invent APIs, files, env vars, or credentials. If it's not in the docs or code, ask or mark an assumption.
- If a Verify step fails twice, stop and report with output instead of guessing.

## Forbidden Changes
- [ ] Disabling `contextIsolation`/`sandbox` or enabling `nodeIntegration`.
- [ ] Interpolating prompt text into AppleScript strings.
- [ ] Adding native injection modules (nut.js/robotjs).
- [ ] Writing outside the storage root / app-data dir.
- [ ] Adding telemetry or network calls without approval.

## Required Checks Before Completion
- [ ] Code builds (`npm start` / `npm run make` as relevant)
- [ ] Tests pass (`npm test`)
- [ ] Lint passes (`npm run lint`)
- [ ] Types pass (`tsc --noEmit`)
- [ ] Security-sensitive changes reviewed
- [ ] Task Verify output pasted; `HANDOFF.md` updated if state changed
