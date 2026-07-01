import { nativeImage } from 'electron';
import path from 'node:path';

/**
 * Create the tray icon from the template PNG.
 * In dev: resolve relative to project root via __dirname.
 * In production: assets are in app bundle resources.
 */
export function createTrayIcon() {
  const iconPath = MAIN_WINDOW_VITE_DEV_SERVER_URL
    ? path.join(__dirname, '../../assets/trayIconTemplate.png')
    : path.join(process.resourcesPath, 'assets/trayIconTemplate.png');

  const icon = nativeImage.createFromPath(iconPath);
  icon.setTemplateImage(true);
  return icon;
}
