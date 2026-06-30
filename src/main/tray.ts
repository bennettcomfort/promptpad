import { Tray, Menu, app } from 'electron';
import { showQuickWindow, toggleQuickWindow } from './windows';
import { createTrayIcon } from './trayIcon';

let tray: Tray | null = null;

export function createTray(): void {
  if (tray) return;

  const icon = createTrayIcon();
  tray = new Tray(icon);
  tray.setToolTip('PromptPad');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Open PromptPad',
      click: () => toggleQuickWindow(),
    },
    { type: 'separator' },
    {
      label: 'Settings',
      click: () => {
        // Stub: settings window will be built in T15
        showQuickWindow();
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => app.quit(),
    },
  ]);

  tray.setContextMenu(contextMenu);

  // Clicking the tray icon toggles the quick window
  tray.on('click', () => toggleQuickWindow());
}

export function destroyTray(): void {
  if (tray) {
    tray.destroy();
    tray = null;
  }
}
