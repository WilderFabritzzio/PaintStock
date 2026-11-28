const { app, BrowserWindow, ipcMain} = require("electron");
const path = require("path");


const DEV_URL = "http://localhost:5173";


//esta funcion solo es para crear el tamaño de la ventana
function crearVentana(){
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

    if(!app.isPackaged){
        //mientras siga programando
        ventana.loadURL(DEV_URL);

    } else {
        // cuando instalemos PainStock
        ventana.loadFile(
            path.join(__dirname, "frontend", "dist", "index.html")
        );
    }

    ventana.loadFile(path.join(__dirname, "src", "index.html"));

}
ipcMain.handle("app:get-version", () => app.getVersion())

//abrir la ventana
app.whenReady().then(()=> {
    crearVentana();

    app.on("activate",()=> {
        if(BrowserWindow.getAllWindows().length===0){
            crearVentana();
        }
    }) 

})

//cerrar la ventana
app.on("window-all-closed", ()=>{
    if(process.platform !== "darwin"){

        app.quit();
    }
})