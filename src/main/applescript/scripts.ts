/**
 * Fixed AppleScript command strings.
 *
 * SECURITY INVARIANT:
 *   NEVER interplate user text into these scripts.
 *   Text is passed to the target app ONLY via the clipboard (Cmd+V).
 *
 * The only variable parameter is the app name, and even that comes from
 * a prior osascript query (System Events process name), not from user input.
 */

/**
 * Activate (bring to front) an application by its process name.
 * The `name` parameter comes from `System Events` — it's a process name,
 * not user-supplied text.
 */
export function activateAppScript(appName: string): string {
  // AppleScript string literal escaping: backslash-escape double quotes
  const escaped = appName.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `tell application "${escaped}" to activate`;
}

/**
 * Send Cmd+V keystroke via System Events.
 * This pastes whatever is on the system clipboard into the frontmost app.
 */
export const PASTE_SCRIPT = `
tell application "System Events"
  keystroke "v" using command down
end tell
`.trim();

/**
 * Get the frontmost application process name.
 * Used by the shortcut handler to capture the target BEFORE showing our window.
 */
export const GET_FRONTAPP_SCRIPT = `
tell application "System Events" to get name of first application process whose frontmost is true
`.trim();
