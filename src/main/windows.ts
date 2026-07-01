import { BrowserWindow } from 'electron';
import path from 'node:path';

let quickWindow: BrowserWindow | null = null;

export function getQuickWindow(): BrowserWindow {
  if (quickWindow && !quickWindow.isDestroyed()) {
    return quickWindow;
  }

  quickWindow = new BrowserWindow({
    width: 720,
    height: 480,
    show: false,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Open DevTools in dev mode so we can see renderer errors
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    quickWindow.webContents.openDevTools({ mode: 'detach' });
    // Forward renderer console to main process so we can debug
    quickWindow.webContents.on('console-message', (_event, level, message) => {
      const prefix = ['verbose','info','warning','error'][level] ?? 'log';
      // eslint-disable-next-line no-console
      console.log(`[Renderer ${prefix}] ${message}`);
    });
  }

  quickWindow.on('close', (event) => {
    // Hide instead of destroy so the window can be reused
    event.preventDefault();
    quickWindow?.hide();
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    quickWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    quickWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
    );
  }

  return quickWindow;
}

export function showQuickWindow(): void {
  const win = getQuickWindow();
  if (win.isMinimized()) {
    win.restore();
  }
  win.show();
  win.focus();
}

export function hideQuickWindow(): void {
  quickWindow?.hide();
}

export function toggleQuickWindow(): void {
  const win = getQuickWindow();
  if (win.isVisible() && win.isFocused()) {
    hideQuickWindow();
  } else {
    showQuickWindow();
  }
}

export function destroyQuickWindow(): void {
  if (quickWindow && !quickWindow.isDestroyed()) {
    quickWindow.destroy();
  }
  quickWindow = null;
}
