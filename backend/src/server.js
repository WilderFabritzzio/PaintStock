
require("dotenv").config({
    path: require("path").resolve(__dirname, "../../.env")
});

const express = require("express");
const helmet = require("helmet");
const { PORT, HOST } = require("./config/server.config");
const manejarErrores = require("./middleware/error.middleware");
const rutasPrincipales = require("./routes/index.routes");
const rutaNoEncontrada = require("./middleware/not-found.middleware");

const app = express();

// SEGURIDAD HTTP
app.use(helmet());

// PERMITIR RECIBIR DATOS JSON
app.use(express.json({ limit: "1mb" }));

// RUTA DE COMPROBACIÓN
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Servidor de PaintStock funcionando correctamente"
    });
});

// RUTAS PRINCIPALES DE LA API
app.use("/api", rutasPrincipales);
// RUTAS NO ENCONTRADAS
app.use(rutaNoEncontrada);

// MANEJO CENTRALIZADO DE ERRORES
app.use(manejarErrores);
// INICIAR SERVIDOR
app.listen(PORT, HOST, () => {
    console.log(`Servidor PaintStock activo en ${HOST}:${PORT}`);
});
