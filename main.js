const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Store = require('electron-store');
require('dotenv').config();

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1080,
    height: 720,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
};

app.whenReady().then(() => {
  createWindow();
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});

// Services
const coupang = require('./services/coupang');
const ytsvc = require('./services/youtube');
const gen = require('./services/generate');

// Simple cache & favorites via electron-store
const store = new Store({ name: 'tubescout', encryptionKey: undefined });

ipcMain.handle('env:get', async () => {
  return { YT_API_KEY: process.env.YT_API_KEY ? 'set' : 'missing', OPENAI_API_KEY: process.env.OPENAI_API_KEY ? 'set' : 'missing' };
});

ipcMain.handle('youtube:search', async (_evt, payload) => {
  const { query, ccOnly, order, publishedAfter, channelId, maxResults } = payload;
  const apiKey = process.env.YT_API_KEY;
  if (!apiKey) { return { error: 'Missing YT_API_KEY in .env' }; }
  try {
    const res = await ytsvc.searchVideos({ apiKey, query, ccOnly, order, publishedAfter, channelId, maxResults });
    return res;
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('youtube:videoStats', async (_evt, ids) => {
  const apiKey = process.env.YT_API_KEY;
  if (!apiKey) { return { error: 'Missing YT_API_KEY in .env' }; }
  try {
    const res = await ytsvc.getVideoStats({ apiKey, ids });
    return res;
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('favorites:list', async () => {
  return store.get('favorites', []);
});

ipcMain.handle('favorites:add', async (_evt, item) => {
  const favs = store.get('favorites', []);
  if (!favs.find(f => f.type === item.type && f.id === item.id)) {
    favs.push(item);
    store.set('favorites', favs);
  }
  return favs;
});

ipcMain.handle('favorites:remove', async (_evt, item) => {
  const favs = store.get('favorites', []);
  const next = favs.filter(f => !(f.type === item.type && f.id === item.id));
  store.set('favorites', next);
  return next;
});

ipcMain.handle('generate:titleScript', async (_evt, payload) => {
  try {
    const result = await gen.generateTitleAndScript(payload);
    return result;
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('export:csv', async (_evt, rows) => {
  // Renderer will build CSV string; this is left in case we want to save to disk via dialog in future.
  return { ok: true };
});


ipcMain.handle('coupang:fetch', async (_evt, url) => {
  try {
    const res = await coupang.fetchProductMeta(url);
    return res;
  } catch (e) {
    return { error: e.message };
  }
});

ipcMain.handle('youtube:relatedByTitle', async (_evt, payload) => {
  const { productTitle, ccOnly, order='viewCount', maxResults=15 } = payload;
  const apiKey = process.env.YT_API_KEY;
  if (!apiKey) { return { error: 'Missing YT_API_KEY in .env' }; }
  try {
    const q = productTitle.replace(/\(.*?\)/g,'').trim();
    const res = await ytsvc.searchVideos({ apiKey, query: `${q} review OR unboxing`, ccOnly, order, maxResults });
    return res;
  } catch (e) {
    return { error: e.message };
  }
});
