const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let lastUpdateStatus = { state: 'idle' };
let installAfterDownload = false;

function send(channel, payload) {
  if (channel === 'update-status') lastUpdateStatus = payload;
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, payload);
}

let checking;
function checkRelease() {
  if (!checking) checking = autoUpdater.checkForUpdates().then(() => true).finally(() => { checking = null; });
  return checking;
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#102d3c',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'app', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  if (app.isPackaged) setTimeout(() => checkRelease().catch(() => {}), 2500);
}

app.whenReady().then(() => {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => send('update-status', { state: 'checking' }));
  autoUpdater.on('update-available', info => send('update-status', { state: 'available', version: info.version }));
  autoUpdater.on('update-not-available', () => send('update-status', { state: 'current' }));
  autoUpdater.on('download-progress', p => send('update-status', { state: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('update-downloaded', info => {
    if (installAfterDownload) {
      send('update-status', { state: 'installing', version: info.version });
      setTimeout(() => autoUpdater.quitAndInstall(false, true), 350);
      return;
    }
    send('update-status', { state: 'ready', version: info.version });
  });
  autoUpdater.on('error', err => { installAfterDownload=false; send('update-status',{state:'error',message:err.message}); });

  ipcMain.handle('update-check', checkRelease);
  ipcMain.handle('update-status-current', () => lastUpdateStatus);
  ipcMain.handle('update-download', () => autoUpdater.downloadUpdate());
  ipcMain.handle('update-and-restart', async () => {
    installAfterDownload = true;
    send('update-status', { state: 'starting' });
    try {
      return await autoUpdater.downloadUpdate();
    } catch (err) {
      installAfterDownload = false;
      throw err;
    }
  });
  ipcMain.handle('update-install', () => autoUpdater.quitAndInstall(false, true));
  ipcMain.handle('app-version', () => app.getVersion());

  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
