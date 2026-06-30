import { clipboard, type NativeImage } from 'electron';
import { execFile } from 'node:child_process';
import { hideQuickWindow, showQuickWindow } from './windows';
import { getCapturedAppName } from './shortcut';
import { activateAppScript, PASTE_SCRIPT } from './applescript/scripts';

/**
 * Stored clipboard content for restoration after injection.
 * We save text, image, and HTML to faithfully restore the clipboard.
 */
interface ClipboardSnapshot {
  text: string | null;
  html: string | null;
  rtf: string | null;
  image: NativeImage | null;
}

/** Error codes for injection result. */
export type InjectionResult =
  | { ok: true }
  | { ok: false; error: string; phase: string };

let lastSnapshot: ClipboardSnapshot | null = null;

/**
 * Save the current clipboard content so it can be restored after injection.
 */
function stashClipboard(): ClipboardSnapshot {
  const snapshot: ClipboardSnapshot = {
    text: null,
    html: null,
    rtf: null,
    image: null,
  };

  // Guard: clipboard availability check
  try {
    snapshot.text = clipboard.readText() || null;

    if (clipboard.availableFormats().includes('text/html')) {
      snapshot.html = clipboard.readHTML() || null;
    }
    if (clipboard.availableFormats().includes('text/rtf')) {
      snapshot.rtf = clipboard.readRTF() || null;
    }
    const img = clipboard.readImage();
    if (!img.isEmpty()) {
      snapshot.image = img;
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[PromptPad] Failed to stash clipboard:', e);
    // Continue with a best-effort empty snapshot
  }

  return snapshot;
}

/**
 * Restore the clipboard to a previously saved snapshot.
 */
function restoreClipboard(snapshot: ClipboardSnapshot | null): void {
  if (!snapshot) return;

  try {
    clipboard.clear();

    // Restore in order of richness
    if (snapshot.image && !snapshot.image.isEmpty()) {
      clipboard.writeImage(snapshot.image);
    }
    if (snapshot.html) {
      clipboard.writeHTML(snapshot.html);
    }
    if (snapshot.rtf) {
      clipboard.writeRTF(snapshot.rtf);
    }
    if (snapshot.text) {
      clipboard.writeText(snapshot.text);
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('[PromptPad] Failed to restore clipboard:', e);
  }
}

/**
 * Run an osascript command and return a result.
 */
function runScript(script: string): Promise<{ ok: true; output: string } | { ok: false; error: string }> {
  return new Promise((resolve) => {
    execFile(
      '/usr/bin/osascript',
      ['-e', script],
      { timeout: 3000 },
      (error, stdout, stderr) => {
        if (error) {
          // eslint-disable-next-line no-console
          console.warn('[PromptPad] osascript failed:', error.message);
          resolve({ ok: false, error: stderr || error.message });
          return;
        }
        resolve({ ok: true, output: stdout.trim() });
      },
    );
  });
}

/**
 * Inject text into the previously captured frontmost application.
 *
 * Flow:
 *   1. Stash the current clipboard
 *   2. Write the injection text to the clipboard
 *   3. Hide the Quick window
 *   4. Activate the captured target app
 *   5. Send Cmd+V keystroke via System Events
 *   6. Wait 150ms for the paste to take effect
 *   7. Restore the original clipboard
 *   8. Re-show the Quick window
 *
 * Text is NEVER interpolated into AppleScript. It travels via the clipboard only.
 */
export async function inject(text: string): Promise<InjectionResult> {
  if (!text) {
    return { ok: false, error: 'No text to inject', phase: 'validation' };
  }

  const targetApp = getCapturedAppName();
  if (!targetApp) {
    return { ok: false, error: 'No captured target app — press the hotkey to capture one first', phase: 'capture' };
  }

  // ---- 1. stash clipboard ----
  lastSnapshot = stashClipboard();

  // ---- 2. write injection text to clipboard ----
  try {
    clipboard.writeText(text);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, error: msg, phase: 'clipboard-write' };
  }

  // ---- 3. hide Quick window ----
  hideQuickWindow();

  // ---- 4. activate target app ----
  const activateResult = await runScript(activateAppScript(targetApp));
  if (!activateResult.ok) {
    // Restore clipboard before returning error
    restoreClipboard(lastSnapshot);
    showQuickWindow();
    return { ok: false, error: activateResult.error, phase: 'activate' };
  }

  // Small delay for window manager to complete activation
  await delay(80);

  // ---- 5. paste (Cmd+V) ----
  const pasteResult = await runScript(PASTE_SCRIPT);
  if (!pasteResult.ok) {
    restoreClipboard(lastSnapshot);
    showQuickWindow();
    return { ok: false, error: pasteResult.error, phase: 'paste' };
  }

  // ---- 6. wait for paste to complete ----
  await delay(150);

  // ---- 7. restore clipboard ----
  restoreClipboard(lastSnapshot);
  lastSnapshot = null;

  // ---- 8. re-show Quick window ----
  showQuickWindow();

  return { ok: true };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
