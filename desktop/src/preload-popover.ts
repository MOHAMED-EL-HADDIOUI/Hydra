// Built to build/preload-popover.cjs. Exposes the minimal IPC surface the
// popover UI needs — no Node access in the renderer.
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('hydra', {
  snapshot: () => ipcRenderer.invoke('hydra:snapshot'),
  openDashboard: () => ipcRenderer.invoke('hydra:open-dashboard'),
  copyBaseUrl: () => ipcRenderer.invoke('hydra:copy-base-url'),
  copyApiKey: () => ipcRenderer.invoke('hydra:copy-api-key'),
  setLoginItem: (open: boolean) => ipcRenderer.invoke('hydra:set-login-item', open),
  quit: () => ipcRenderer.invoke('hydra:quit'),
  onRefresh: (cb: () => void) => ipcRenderer.on('hydra:refresh', cb),
});

