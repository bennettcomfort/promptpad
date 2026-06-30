import { contextBridge } from 'electron';

// Expose a typed window.api via contextBridge with an empty allow-list for now.
// Channels will be added as tasks progress (T8, T10, etc.).
const api = {};

contextBridge.exposeInMainWorld('api', api);

// Type augmentation so renderer code can reference window.api
declare global {
  interface Window {
    api: typeof api;
  }
}
