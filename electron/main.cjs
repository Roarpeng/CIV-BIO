const { app, BrowserWindow, ipcMain, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { createLocalLlmManager } = require('./localLlmManager.cjs');

let localLlm = null;
function getLocalLlm() {
  if (!localLlm) {
    localLlm = createLocalLlmManager({
      appRoot: path.join(__dirname, '..'),
      userDataDir: app.getPath('userData'),
      resourcesPath: process.resourcesPath,
    });
  }
  return localLlm;
}

// Optional native Steamworks bridge (install `steamworks.js` when packaging with Steam SDK)
let steamClient = null;
try {
  const steamworks = require('steamworks.js');
  const appIdPath = path.join(__dirname, '..', 'steam', 'steam_appid.txt');
  const rawAppId = fs.existsSync(appIdPath)
    ? Number(fs.readFileSync(appIdPath, 'utf8').trim())
    : 480;
  steamClient = steamworks.init(Number.isFinite(rawAppId) && rawAppId > 0 ? rawAppId : 480);
} catch {
  steamClient = null;
}

function getCloudDir() {
  const dir = path.join(app.getPath('userData'), 'steam_cloud');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function safeKey(key) {
  return String(key || 'default')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .slice(0, 64);
}

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    backgroundColor: '#080C16',
    title: 'SPECULUM · Mirror World',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Load offline built dist/index.html (or dev URL when provided)
  const devUrl = process.env.ELECTRON_DEV_URL;
  if (devUrl) {
    win.loadURL(devUrl);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  // F11 toggles fullscreen cleanly
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    }
  });

  // Safe external URL handler (never opens untrusted popups inside game window)
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://store.steampowered.com') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

ipcMain.on('steam:unlock-achievement', (_e, achievementId) => {
  const id = safeKey(achievementId);
  try {
    if (steamClient?.achievement?.activate) {
      steamClient.achievement.activate(id);
    }
  } catch {
    // Graceful no-op when running outside Steam client
  }
});

ipcMain.on('steam:write-cloud', (_e, payload) => {
  try {
    const file = path.join(getCloudDir(), `${safeKey(payload?.key)}.json`);
    const text = String(payload?.jsonText ?? '');
    if (steamClient?.cloud?.writeFile) {
      steamClient.cloud.writeFile(`${safeKey(payload?.key)}.json`, text);
    }
    fs.writeFileSync(file, text, 'utf8');
  } catch {
    // Ignore disk quota errors
  }
});

ipcMain.handle('steam:read-cloud', (_e, key) => {
  try {
    const name = `${safeKey(key)}.json`;
    if (steamClient?.cloud?.fileExists?.(name)) {
      return steamClient.cloud.readFile(name);
    }
    const file = path.join(getCloudDir(), name);
    if (fs.existsSync(file)) {
      return fs.readFileSync(file, 'utf8');
    }
  } catch {
    return null;
  }
  return null;
});

ipcMain.on('app:toggle-fullscreen', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.setFullScreen(!win.isFullScreen());
});

ipcMain.on('app:open-external', (_e, url) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('steam://'))) {
    shell.openExternal(url);
  }
});

ipcMain.handle('local-llm:status', () => getLocalLlm().getStatus());
ipcMain.handle('local-llm:scan', () => getLocalLlm().scan());
ipcMain.handle('local-llm:start', (_e, modelPath) => getLocalLlm().start(modelPath));
ipcMain.handle('local-llm:stop', () => getLocalLlm().stop());
ipcMain.handle('local-llm:open-models-folder', async () => {
  const dir = getLocalLlm().getStatus().modelsDir;
  fs.mkdirSync(dir, { recursive: true });
  return shell.openPath(dir);
});

app.whenReady().then(() => {
  getLocalLlm();
  createMainWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('before-quit', () => {
  if (localLlm) {
    localLlm.stop();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
