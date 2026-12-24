
function rutaNoEncontrada(req, res) {
    res.status(404).json({
        success: false,
        message: "La ruta solicitada no existe",
        path: req.originalUrl
    });
}

module.exports = rutaNoEncontrada;
