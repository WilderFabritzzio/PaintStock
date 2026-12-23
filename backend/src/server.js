
const express = require("express");
const { PORT, HOST } = require("./config/server.config");

const app = express();

// Permitir recibir datos JSON
app.use(express.json());

// Ruta de comprobación
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Servidor de PaintStock funcionando correctamente"
    });
});

// Iniciar servidor
app.listen(PORT, HOST, () => {
    console.log(`Servidor PaintStock activo en ${HOST}:${PORT}`);
});
