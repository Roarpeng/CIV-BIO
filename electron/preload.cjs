const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('steamBridge', {
  isDesktop: true,
  unlockAchievement: (achievementId) => {
    ipcRenderer.send('steam:unlock-achievement', achievementId);
  },
  writeCloudFile: (key, jsonText) => {
    ipcRenderer.send('steam:write-cloud', { key, jsonText });
  },
  readCloudFile: (key) => ipcRenderer.invoke('steam:read-cloud', key),
  toggleFullscreen: () => {
    ipcRenderer.send('app:toggle-fullscreen');
  },
  openExternalUrl: (url) => {
    ipcRenderer.send('app:open-external', url);
  },
});
