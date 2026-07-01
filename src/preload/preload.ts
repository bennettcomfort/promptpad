import { contextBridge, ipcRenderer } from 'electron';

/**
 * Injection result from the main process.
 */
interface InjectResult {
  ok: boolean;
  error?: string;
}

/**
 * Allow-listed IPC API exposed to the renderer via contextBridge.
 * Every channel is explicitly named — no wildcards.
 */
const api = {
  /** Inject text into the previously captured frontmost app. */
  inject: (text: string): Promise<InjectResult> => {
    return ipcRenderer.invoke('inject', text);
  },

  /** Hide the Quick window (called after injection or on Escape). */
  hideWindow: (): void => {
    ipcRenderer.send('window:hide');
  },
};

contextBridge.exposeInMainWorld('api', api);

// Type augmentation so renderer code can reference window.api with full types.
declare global {
  interface Window {
    api: typeof api;
  }
}
