const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

// FUNCIÓN GENERAL PARA COMUNICARSE CON EL BACKEND
export async function solicitarAPI(ruta, opciones = {}) {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...opciones.headers
        }
    });

    const datos = await respuesta.json();

    if (!respuesta.ok) {
        throw new Error(
            datos.message || "Error al comunicarse con el servidor"
        );
    }

    return datos;
}

// COMPROBAR CONEXIÓN CON EL SERVIDOR
export async function comprobarConexion() {
    try {
        const respuesta = await solicitarAPI("/health");

        return {
            conectado: true,
            mensaje: respuesta.message
        };
    } catch (error) {
        return {
            conectado: false,
            mensaje: error.message
        };
    }
}