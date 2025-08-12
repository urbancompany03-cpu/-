const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getEnv: () => ipcRenderer.invoke('env:get'),
  searchYouTube: (payload) => ipcRenderer.invoke('youtube:search', payload),
  getVideoStats: (ids) => ipcRenderer.invoke('youtube:videoStats', ids),
  listFavorites: () => ipcRenderer.invoke('favorites:list'),
  addFavorite: (item) => ipcRenderer.invoke('favorites:add', item),
  removeFavorite: (item) => ipcRenderer.invoke('favorites:remove', item),
  generateTitleScript: (payload) => ipcRenderer.invoke('generate:titleScript', payload),
  exportCSV: (rows) => ipcRenderer.invoke('export:csv', rows),
  fetchCoupang: (url) => ipcRenderer.invoke('coupang:fetch', url),
  searchRelated: (payload) => ipcRenderer.invoke('youtube:relatedByTitle', payload),
});
