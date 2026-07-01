import { globalShortcut } from 'electron';
import { execFile } from 'node:child_process';
import { showQuickWindow } from './windows';

// Stored for T7 (injection service) to use when injecting into the captured app.
let capturedAppName: string | null = null;

/** Returns the frontmost app name captured on the last hotkey trigger, or null. */
export function getCapturedAppName(): string | null {
  return capturedAppName;
}

/** Default hotkey; will be configurable in T15. */
const DEFAULT_HOTKEY = 'Alt+Command+Space';

/**
 * Ask System Events for the display name of the frontmost application process.
 * Returns the name string, or null if the query fails.
 */
function getFrontmostApp(): Promise<string | null> {
  const script = `tell application "System Events" to get name of first application process whose frontmost is true`;

  return new Promise((resolve) => {
    execFile(
      '/usr/bin/osascript',
      ['-e', script],
      { timeout: 2000 },
      (error, stdout) => {
        if (error) {
          // eslint-disable-next-line no-console
          console.warn('[PromptPad] Failed to get frontmost app:', error.message);
          resolve(null);
          return;
        }
        const name = stdout.trim();
        resolve(name || null);
      },
    );
  });
}

/**
 * Register the global hotkey. On trigger:
 *   1. Capture the current frontmost app (for later injection in T7).
 *   2. Show and focus the Quick window.
 *
 * Logs a warning if registration fails (hotkey conflict).
 */
export function registerShortcut(): void {
  let registered = false;

  // ---- capture frontmost app and show window ----
  const onTrigger = async () => {
    // Capture before showing our window, otherwise we capture ourselves.
    const frontmost = await getFrontmostApp();
    capturedAppName = frontmost;
    // eslint-disable-next-line no-console
    console.log(`[PromptPad] Hotkey triggered. Frontmost app: ${frontmost ?? '(unknown)'}`);

    showQuickWindow();
  };

  // ---- attempt registration ----
  try {
    registered = globalShortcut.register(DEFAULT_HOTKEY, onTrigger);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('[PromptPad] Failed to register global shortcut:', err);
  }

  if (registered) {
    // eslint-disable-next-line no-console
    console.log(`[PromptPad] Global shortcut registered: ${DEFAULT_HOTKEY}`);
  } else {
    // eslint-disable-next-line no-console
    console.warn(
      `[PromptPad] Global shortcut "${DEFAULT_HOTKEY}" is already in use by another app.\n` +
        '  PromptPad will not respond to the hotkey until it is changed in Settings (T15).',
    );
  }
}

/**
 * Unregister all global shortcuts. Called before quit.
 */
export function unregisterShortcut(): void {
  globalShortcut.unregisterAll();
  // eslint-disable-next-line no-console
  console.log('[PromptPad] Global shortcuts unregistered');
}
