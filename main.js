
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

const DEV_URL = "https://localhost:5173";

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1366,
        height: 850,
        minWidth: 1100,
        minHeight: 700,
        title: "PaintStock",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });

    if (!app.isPackaged) {
        ventana.loadURL(DEV_URL);
    } else {
        ventana.loadFile(
            path.join(__dirname, "frontend", "dist", "index.html")
        );
    }
}

ipcMain.handle("app:get-version", () => app.getVersion());

app.whenReady().then(() => {
    crearVentana();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            crearVentana();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
