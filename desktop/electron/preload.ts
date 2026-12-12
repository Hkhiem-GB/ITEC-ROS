import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// IPC channels without exposing the entire remote or electron object
contextBridge.exposeInMainWorld('itecrosDesktop', {
  platform: process.platform,
  isElectron: true,
  appVersion: '1.0.0',
  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
  setWindowMode: (mode: 'windowed' | 'maximized' | 'fullscreen') => ipcRenderer.send('window:setMode', mode),
  getWindowMode: () => ipcRenderer.invoke('window:getMode'),
});
