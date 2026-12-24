
const { rateLimit } = require("express-rate-limit");

// LÍMITE PARA FUNCIONES SENSIBLES (COMO EL INICIO DE SESIÓN)
const limiteGeneral = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Demasiadas solicitudes. Inténtalo nuevamente más tarde."
    }
});

module.exports = limiteGeneral;
