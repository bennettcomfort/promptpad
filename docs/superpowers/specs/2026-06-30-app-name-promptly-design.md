# App Name — Promptly (design)

**Date:** 2026-06-30
**Status:** Approved (naming decision); rename sweep deferred to implementation plan
**Supersedes:** the "PromptPad" placeholder name (open question in `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`)

## Decision
The app's name is **Promptly** (product name `Promptly`, package name `promptly`). This replaces the working placeholder "PromptPad" everywhere it is user-visible.

## Context
Promptly is a lightweight macOS menu-bar Markdown prompt editor: a global hotkey opens a scratch/quick window, you write or pick a prompt, and it is injected (clipboard + auto-paste) into the app you were just using. The placeholder name "PromptPad" was always flagged as the one unresolved naming question across the planning docs.

The naming direction was chosen deliberately:
- **Literal**, anchored on the root word "prompt" (the user's stated preference over coined/playful/CLI-style names).
- **Availability/uniqueness intentionally not a constraint** — this is a personal tool, so collisions with other products or domains are accepted. The name is optimized purely for how well it fits.

## Why "Promptly"
- **Literal to the root.** It *is* the word "prompt," satisfying the "must relate to prompt/pad/notes/md/mark" requirement directly.
- **Names the differentiator.** "Promptly" = quickly / on cue. The product's distinguishing behavior — hotkey → write → it's *promptly* in your focused app — is encoded in the name itself, so the name carries positioning without a tagline. Every other notes/Markdown app competes on editing; Promptly competes on the fast injection, and the name leads with that.
- **Reads well in every surface** it appears: menu-bar tooltip, `Promptly.app`, a clean one-word product name.

### Alternatives considered
- **Family A — Prompt + surface** (`PromptPad`, `PromptDeck`, `PromptBar`): clear but reads like a *static* notepad; undersells the injection.
- **Family C — Markdown-forward** (`MarkPad`, `MarkJot`, `MarkDrop`): leans on a crowded, undifferentiated "Markdown editor" category and buries the prompt-injection angle.
- **Family B — Prompt + motion** (`Promptly`, `PromptDrop`, `PromptFlick`): foregrounds the injection. `Promptly` won within this family for being literal *and* self-explaining the speed.

### Accepted tradeoff
"Promptly" is a common English word and will not be a unique search term or an obviously ownable brand. Accepted: this is a personal tool where discoverability and trademark are non-goals (per `SPEC.md` non-goals and the explicit constraint decision in this brainstorm).

## Scope of the rename (implementation)
All changes are mechanical string replacements; no behavioral change.

**Code / config:**
- `package.json` → `name: "promptly"`, `productName: "Promptly"`.
- UI strings: title-bar label in `src/renderer/App.tsx`; tray label/menu in `src/main/tray.ts`.
- Log prefixes: `[PromptPad]` → `[Promptly]` across `src/main/*`, `src/renderer/*`.
- Electron Forge packaging output name (follows `productName`).

**Docs:**
- `SPEC.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `HANDOFF.md`, `DESIGN_DECISIONS.md`, `IDEAS.md`: "PromptPad" → "Promptly"; resolve the "final app name" open question to **Promptly** in each list that tracks it.

**Explicitly out of scope:**
- The repo directory name (`.../Active/PromptPad`) and the git remote — renaming these is disruptive and purely cosmetic; the product name is what users see. Leave as-is.

## Verification
- `grep -ri "promptpad" .` (excluding the repo dir name, `node_modules`, and `.git`) returns no matches after the sweep.
- `npm start` shows "Promptly" in the title bar and tray; logs read `[Promptly]`.
- `npm run lint`, `npx tsc --noEmit`, and `npm test` remain green (rename is non-behavioral).
