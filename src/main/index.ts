import { app } from 'electron';
import started from 'electron-squirrel-startup';
import { createTray, destroyTray } from './tray';
import { getQuickWindow, showQuickWindow, destroyQuickWindow } from './windows';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

app.on('ready', () => {
  // Hide dock icon so the app is menu-bar–only. Must be done after ready.
  if (app.dock) {
    app.dock.hide();
  }

  // Pre-create the quick window (hidden) so first show is instant.
  getQuickWindow();
  createTray();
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
  destroyQuickWindow();
  destroyTray();
});
