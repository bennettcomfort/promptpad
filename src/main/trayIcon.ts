import { nativeImage } from 'electron';

/**
 * A 16×16 black square PNG encoded as base64.
 * Used as a fallback tray icon that works regardless of asset paths.
 * macOS template image mode will render it appropriately for light/dark menu bars.
 */
const BLACK_SQUARE_PNG_B64 =
  'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADhlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAAqACAAQAAAABAAAAEKADAAQAAAABAAAAEAAAAAAXnVPIAAAAE0lEQVQ4EWNgGAWjYBSMglEwCgYCAAeeAAFbUoH6AAAAAElFTkSuQmCC';

export function createTrayIcon() {
  const img = nativeImage.createFromBuffer(
    Buffer.from(BLACK_SQUARE_PNG_B64, 'base64')
  );
  img.setTemplateImage(true);
  return img;
}
