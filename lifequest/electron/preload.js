const { contextBridge } = require("electron");

// Expose minimal desktop info to the renderer
contextBridge.exposeInMainWorld("desktop", {
  isDesktop: true,
  platform: process.platform,
});
