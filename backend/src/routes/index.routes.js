const express = require("express");

const router = express.Router();

// RUTA PRINCIPAL DE LA API
router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API de PaintStock funcionando correctamente"
    });
});

module.exports = router;