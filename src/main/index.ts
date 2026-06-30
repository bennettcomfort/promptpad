import { app } from 'electron';
import started from 'electron-squirrel-startup';
import { createTray, destroyTray } from './tray';
import { getQuickWindow, showQuickWindow, destroyQuickWindow } from './windows';
import { registerShortcut, unregisterShortcut } from './shortcut';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

app.on('ready', () => {
  // eslint-disable-next-line no-console
  console.log('[PromptPad] App ready');

  // Hide dock icon so the app is menu-bar–only.
  if (app.dock) {
    app.dock.hide();
    // eslint-disable-next-line no-console
    console.log('[PromptPad] Dock icon hidden');
  }

  // Pre-create the quick window (hidden) so first show is instant.
  getQuickWindow();
  // eslint-disable-next-line no-console
  console.log('[PromptPad] Quick window created (hidden)');

  createTray();
  // eslint-disable-next-line no-console
  console.log('[PromptPad] Tray created');

  registerShortcut();
});

// On macOS, re-showing the app (e.g. from Finder) should toggle the window.
app.on('activate', () => {
  showQuickWindow();
});

// Prevent default quit when windows are closed; menu-bar apps stay alive.
app.on('window-all-closed', () => {
  // Menu-bar apps stay alive even when all windows are hidden.
  // On macOS this is the default behavior; no-op here for clarity.
});

app.on('before-quit', () => {
  unregisterShortcut();
  destroyQuickWindow();
  destroyTray();
});
