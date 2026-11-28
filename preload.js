const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("paintStock", {
    getAppVersion: () => ipcRenderer.invoke("app:get-version")
});
