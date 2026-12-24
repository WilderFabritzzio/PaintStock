
function manejarErrores(err, req, res, next) {
    console.error("Error en PaintStock:", err);

    const status = err.status || 500;

    res.status(status).json({
        success: false,
        message: status === 500
            ? "Ha ocurrido un error interno en el servidor"
            : err.message
    });
}

module.exports = manejarErrores;
