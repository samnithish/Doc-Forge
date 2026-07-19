const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),

  // File operations
  selectDirectory: () => ipcRenderer.invoke('select-directory'),
  selectFile: (filters) => ipcRenderer.invoke('select-file', filters),

  // Document generation
  generateDocument: (data) => ipcRenderer.invoke('generate-document', data),

  // PowerShell
  runPowerShell: (script, args) => ipcRenderer.invoke('run-powershell', { script, args }),

  // Utilities
  openFolder: (path) => ipcRenderer.invoke('open-folder', path),
});
