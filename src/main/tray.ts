import { Tray, Menu, nativeImage, app } from 'electron';
import path from 'node:path';
import { showQuickWindow, toggleQuickWindow } from './windows';

let tray: Tray | null = null;

export function createTray(): void {
  if (tray) return;

  // Resolve icon for both development (__dirname inside .vite/build) and production.
  const iconPath = MAIN_WINDOW_VITE_DEV_SERVER_URL
    ? path.join(__dirname, '../../assets/trayIconTemplate.svg')
    : path.join(process.resourcesPath, 'assets/trayIconTemplate.svg');
  const icon = nativeImage.createFromPath(iconPath);
  // macOS: template images automatically invert for dark menu bar
  icon.setTemplateImage(true);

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
