const { app, BrowserWindow, Menu, nativeTheme, shell } = require('electron');
const path = require('path');

const isMac = process.platform === 'darwin';
const NAME = app.name;

const overlay = () => nativeTheme.shouldUseDarkColors
  ? { color: '#0B0D17', symbolColor: '#EEF1F6', height: 40 }
  : { color: '#F6F7F9', symbolColor: '#0B0D17', height: 40 };

function createMainWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 720,
    ...(isMac
      ? { titleBarStyle: 'hiddenInset' }
      : { titleBarStyle: 'hidden', titleBarOverlay: overlay() }),
    autoHideMenuBar: true,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0B0D17' : '#F6F7F9',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
  });
  const retheme = () => { if (!isMac && !win.isDestroyed()) win.setTitleBarOverlay(overlay()); };
  nativeTheme.on('updated', retheme);
  win.on('closed', () => nativeTheme.off('updated', retheme));
  win.loadFile('index.html');
  return win;
}

function createTvWindow() {
  const win = new BrowserWindow({
    kiosk: true,
    backgroundColor: '#0B0D17',
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true },
  });
  win.removeMenu();
  win.webContents.on('did-finish-load', () => win.webContents.insertCSS('*{cursor:none!important}'));
  // kiosk swallows window chrome, so keep a keyboard way out for the HTPC owner
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.control && i.shift && i.key.toLowerCase() === 'q') app.quit();
  });
  win.loadFile('index.html');
  return win;
}

function openAbout() {
  const win = new BrowserWindow({
    width: 320,
    height: 400,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    autoHideMenuBar: true,
    title: `About ${NAME}`,
    backgroundColor: '#0B0D17',
    webPreferences: { contextIsolation: true },
  });
  win.removeMenu();
  win.loadFile(path.join(__dirname, 'about.html'), { query: { name: NAME, version: app.getVersion() } });
}

function appMenu({ checkForUpdates, openSettings, helpUrl }) {
  const about = { label: `About ${NAME}`, click: openAbout };
  const updates = { label: 'Check for Updates…', click: checkForUpdates };
  const settings = { label: 'Settings…', accelerator: 'CmdOrCtrl+,', click: openSettings };
  return Menu.buildFromTemplate([
  ...(isMac
    ? [{ label: NAME, submenu: [about, updates, { type: 'separator' }, settings, { type: 'separator' },
        { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] }]
    : [{ label: 'File', submenu: [settings, updates, { type: 'separator' }, { role: 'quit' }] }]),
  { role: 'editMenu' },
  { role: 'viewMenu' },
  { role: 'windowMenu' },
  { role: 'help', submenu: [
    { label: `${NAME} Help`, click: () => shell.openExternal(helpUrl) },
    { label: 'Applied Entropy', click: () => shell.openExternal('https://appliedentropy.dev') },
    ...(isMac ? [] : [{ type: 'separator' }, about]),
  ] },
  ]);
}

module.exports = { createMainWindow, createTvWindow, openAbout, appMenu };
