import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The built directory structure
//
// ├─┬ dist-electron
// │ ├── main.js
// │ └── preload.mjs
// ├─┬ dist
// │ └── index.html

process.env.APP_ROOT = path.join(__dirname, '..');

export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron');
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist');

process.env.VITE_PUBLIC = process.env.VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST;

let win: BrowserWindow | null = null;

function getAppIcon(): string {
  const publicDir = process.env.VITE_PUBLIC || path.join(process.env.APP_ROOT || __dirname, 'public');
  if (process.platform === 'win32') {
    return path.join(publicDir, 'assets', 'brand', 'app-icon.ico');
  }
  return path.join(publicDir, 'assets', 'brand', 'app-icon.png');
}

function createWindow() {
  const iconPath = getAppIcon();

  win = new BrowserWindow({
    title: 'ITECROS — Esports Team & Tournament Management System',
    icon: iconPath,
    width: 1440,
    height: 900,
    minWidth: 1080,
    minHeight: 700,
    backgroundColor: '#0B0E14',
    titleBarStyle: 'default',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Window control IPC handlers
  ipcMain.on('window:minimize', () => {
    win?.minimize();
  });

  ipcMain.on('window:maximize', () => {
    if (win?.isMaximized()) {
      win.unmaximize();
    } else {
      win?.maximize();
    }
  });

  ipcMain.on('window:close', () => {
    win?.close();
  });

  ipcMain.handle('window:isMaximized', () => {
    return win?.isMaximized() ?? false;
  });

  ipcMain.on('window:setMode', (_event, mode: 'windowed' | 'maximized' | 'fullscreen') => {
    if (!win) return;
    if (mode === 'fullscreen') {
      win.setFullScreen(true);
    } else if (mode === 'maximized') {
      if (win.isFullScreen()) win.setFullScreen(false);
      if (!win.isMaximized()) win.maximize();
    } else {
      // windowed
      if (win.isFullScreen()) win.setFullScreen(false);
      if (win.isMaximized()) win.unmaximize();
      win.setSize(1440, 900);
      win.center();
    }
  });

  ipcMain.handle('window:getMode', () => {
    if (!win) return 'windowed';
    if (win.isFullScreen()) return 'fullscreen';
    if (win.isMaximized()) return 'maximized';
    return 'windowed';
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'));
  }
}

// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    win = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(createWindow);
