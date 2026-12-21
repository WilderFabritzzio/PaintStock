
import "./styles/main.css";
import { renderInventario, iniciarInventario } from "./pages/inventario.js";
import { renderClientes, iniciarClientes } from "./pages/clientes.js";
import { renderFacturas, iniciarFacturas } from "./pages/facturas.js";
import { renderMovimientos, iniciarMovimientos } from "./pages/movimientos.js";
import { obtenerProductos, registrarVenta } from "./database/db.js";

const app = document.getElementById("app");
// REGISTRAR SERVICE WORKER SOLO EN PRODUCCIÓN
if (import.meta.env.PROD && "serviceWorker" in navigator) {
    window.addEventListener("load", async () => {
        try {
            const registro = await navigator.serviceWorker.register(
                "/service-worker.js"
            );

            console.log("Service Worker registrado:", registro);

        } catch (error) {
            console.error("Error al registrar Service Worker:", error);
        }
    });
}
// =====================================
// PAINTSTOCK - ESCÁNER GLOBAL
// =====================================

let bufferEscaner = "";
let ultimoCaracterEscaner = 0;

document.addEventListener("keydown", async (evento) => {
    // No capturar cuando se está escribiendo en un campo
    const elemento = evento.target;

    if (
        elemento.tagName === "INPUT" ||
        elemento.tagName === "TEXTAREA" ||
        elemento.tagName === "SELECT" ||
        elemento.isContentEditable
    ) {
        bufferEscaner = "";
        return;
    }

    // Ignorar teclas especiales
    if (evento.ctrlKey || evento.altKey || evento.metaKey) return;

    // El escáner normalmente termina enviando Enter
    if (evento.key === "Enter") {
        const codigoEscaneado = bufferEscaner.trim();

        bufferEscaner = "";

        if (codigoEscaneado.length >= 6) {
            await procesarCodigoEscaneado(codigoEscaneado);
        }

        return;
    }

    // Capturar caracteres del código
    if (evento.key.length === 1) {
        const ahora = Date.now();

        // Si pasó demasiado tiempo, comenzar una nueva lectura
        if (ahora - ultimoCaracterEscaner > 100) {
            bufferEscaner = "";
        }

        bufferEscaner += evento.key;
        ultimoCaracterEscaner = ahora;
    }
});
// PROCESAR CÓDIGO ESCANEADO
async function procesarCodigoEscaneado(codigoEscaneado) {
    try {
        const productos = await obtenerProductos();

        const codigoNormalizado = codigoEscaneado.trim().toLowerCase();

        // Buscar el producto que contiene ese código de barras
        const productoEncontrado = productos.find(producto =>
            (producto.codigosBarras || []).some(item =>
                item.codigo.trim().toLowerCase() === codigoNormalizado
            )
        );

        if (!productoEncontrado) {
            mostrarNotificacionEscaner(
                `Código no registrado: ${codigoEscaneado}`,
                "error"
            );
            return;
        }

        // Identificar la presentación escaneada
        const presentacion = productoEncontrado.codigosBarras.find(item =>
            item.codigo.trim().toLowerCase() === codigoNormalizado
        );

        const cantidad = Number(presentacion.cantidad) || 1;

        // Registrar venta y descontar stock
        const movimiento = await registrarVenta(
            productoEncontrado.id,
            cantidad,
            codigoEscaneado
        );

        mostrarNotificacionEscaner(
            `Venta registrada: ${productoEncontrado.nombre} (-${cantidad})`,
            "exito"
        );

        console.log("Venta registrada correctamente:", movimiento);

    } catch (error) {
        console.error("Error al procesar el escaneo:", error);

mostrarNotificacionEscaner(
    error.message || "No se pudo registrar la venta.",
    "error"
);
    }
}

// MOSTRAR NOTIFICACIONES DEL ESCÁNER
function mostrarNotificacionEscaner(mensaje, tipo = "exito") {
    let notificacion = document.getElementById("notificacion-escaner");

    if (!notificacion) {
        notificacion = document.createElement("div");
        notificacion.id = "notificacion-escaner";
        document.body.appendChild(notificacion);
    }

    notificacion.textContent = mensaje;
    notificacion.className = `notificacion-escaner ${tipo}`;
    notificacion.hidden = false;

    clearTimeout(notificacion.timeout);

    notificacion.timeout = setTimeout(() => {
        notificacion.hidden = true;
    }, 3000);
}

const paginas = {
    dashboard: {
        titulo: "Dashboard",
        descripcion: "Resumen general de tu negocio"
    },
    inventario: {
        titulo: "Inventario",
        descripcion: "Administra tus productos y existencias"
    },
    clientes: {
        titulo: "Clientes",
        descripcion: "Administra la información de tus clientes"
    },
    facturas: {
        titulo: "Facturas por pagar",
        descripcion: "Controla tus facturas, pagos y vencimiento"
    },
    movimientos: {
        titulo: "Movimientos",
        descripcion: "Controla las entradas y salidas de inventario"
    }
};

// ESTRUCTURA PRINCIPAL DE LA APLICACIÓN
function renderizarLayout() {
    app.innerHTML = `
        <div class="layout">

            <aside class="sidebar" id="sidebar">
                <div class="brand">
                    <div class="brand-icon">P</div>
                    <div>
                        <h2>PaintStock</h2>
                        <span>Gestión de pinturas</span>
                    </div>
                </div>
                

                <div class="menu-label">MENÚ PRINCIPAL</div>

                <nav class="navigation">
                    <a href="#dashboard" class="nav-item" data-page="dashboard">
                        <span>▦</span> Dashboard
                    </a>

                    <a href="#inventario" class="nav-item" data-page="inventario">
                        <span>▤</span> Inventario
                    </a>

                    <a href="#clientes" class="nav-item" data-page="clientes">
                        <span>♙</span> Clientes
                    </a>

                    <a href="facturas" class="nav-item" data-page="facturas">
                        <span>🧾</span> Facturas por pagar
                    </a>

                    <a href="#movimientos" class="nav-item" data-page="movimientos">
                        <span>⇄</span> Movimientos
                    </a>
                </nav>

                <div class="sidebar-bottom">
                    <div class="user-avatar">A</div>
                    <div class="user-info">
                        <strong>Administrador</strong>
                        <span>Panel de gestión</span>
                    </div>
                </div>
            </aside>

            <div class="sidebar-overlay" id="sidebarOverlay"></div>

            <main class="main-content">
                <header class="topbar">
                <button type="button" class="btn-menu-mobile" id="btnMenuMobile">
                    ☰
                </button>
                    <div>
                        <h1 id="page-title"></h1>
                        <p id="page-description"></p>
                    </div>

                    <div class="topbar-right">
                        <span class="status-indicator"></span>
                        <span>Sistema operativo</span>
                    </div>
                </header>

                <section id="page-content"></section>
            </main>

        </div>
    `;
}

// MOSTRAR LAS DIFERENTES PÁGINAS
function renderizarPagina(nombre) {
    const pagina = paginas[nombre] || paginas.dashboard;

    document.getElementById("page-title").textContent = pagina.titulo;
    document.getElementById("page-description").textContent = pagina.descripcion;

    document.querySelectorAll(".nav-item").forEach(enlace => {
        enlace.classList.toggle("active", enlace.dataset.page === nombre);
    });

    const contenido = document.getElementById("page-content");

    // MÓDULO DE INVENTARIO
    if (nombre === "inventario") {
        contenido.innerHTML = renderInventario();
        iniciarInventario();
        return;
    }
    if (nombre === "facturas") {
    contenido.innerHTML = renderFacturas();
    iniciarFacturas();
    return;
    }
    // MÓDULO DE CLIENTES
    if (nombre === "clientes") {
        contenido.innerHTML = renderClientes();
        iniciarClientes();
        return;
    }
    // MÓDULO DE MOVIMIENTOS
    if (nombre === "movimientos") {
        contenido.innerHTML = renderMovimientos();
        iniciarMovimientos();
        return;
    }
    // DASHBOARD
    if (nombre === "dashboard") {
        contenido.innerHTML = `
            <section class="welcome">
                <div>
                    <h2>¡Bienvenido a PaintStock!</h2>
                    <p>Administra tu inventario y controla tu negocio desde un solo lugar.</p>
                </div>
                <div class="welcome-icon">🎨</div>
            </section>

            <section class="stats-grid">
                <article class="stat-card">
                    <div class="stat-icon blue">▤</div>
                    <span>Total de productos</span>
                    <h2>0</h2>
                    <small>Productos registrados</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon orange">⚠</div>
                    <span>Stock bajo</span>
                    <h2>0</h2>
                    <small>Productos por reponer</small>
                </article>


                <article class="stat-card">
                    <div class="stat-icon purple">♙</div>
                    <span>Total de clientes</span>
                    <h2>0</h2>
                    <small>Clientes registrados</small>
                </article>
            </section>

            <section class="dashboard-bottom">
                <article class="panel">
                    <div class="panel-header">
                        <h3>Actividad reciente</h3>
                        <span>Últimos movimientos</span>
                    </div>

                    <div class="empty-state">
                        <div>📋</div>
                        <h4>Sin actividad todavía</h4>
                        <p>Los movimientos de tu inventario aparecerán aquí.</p>
                    </div>
                </article>

                <article class="panel">
                    <div class="panel-header">
                        <h3>Accesos rápidos</h3>
                        <span>Acciones frecuentes</span>
                    </div>

                    <div class="quick-actions">
                        <button type="button">＋ Registrar producto</button>
                        <button type="button">⇄ Registrar movimiento</button>
                    </div>
                </article>
            </section>
        `;

        return;
    }

    // DEMÁS MÓDULOS
    contenido.innerHTML = `
        <section class="panel">
            <div class="empty-state">
                <div>🚧</div>
                <h4>${pagina.titulo}</h4>
                <p>Estamos preparando este módulo.</p>
            </div>
        </section>
    `;
}

// NAVEGACIÓN
function navegar(nombre) {
    renderizarPagina(nombre);
}


// INICIAR APLICACIÓN
renderizarLayout();

// MENÚ PARA CELULARES
const sidebar = document.getElementById("sidebar");
const btnMenuMobile = document.getElementById("btnMenuMobile");
const sidebarOverlay = document.getElementById("sidebarOverlay");

// ABRIR Y CERRAR MENÚ
btnMenuMobile.addEventListener("click", () => {
    sidebar.classList.toggle("sidebar-open");
    sidebarOverlay.classList.toggle("active");
});

// CERRAR MENÚ AL TOCAR EL FONDO
sidebarOverlay.addEventListener("click", () => {
    sidebar.classList.remove("sidebar-open");
    sidebarOverlay.classList.remove("active");
});

document.querySelector(".navigation").addEventListener("click", evento => {
    const enlace = evento.target.closest("[data-page]");

    if (!enlace) return;

    evento.preventDefault();

    const pagina = enlace.dataset.page;

    history.replaceState(null, "", `#${pagina}`);
    navegar(pagina);

    // Cerrar el menú y quitar el fondo oscuro
    sidebar.classList.remove("sidebar-open");
    sidebarOverlay.classList.remove("active");
});

// ABRIR LA PÁGINA INICIAL
const paginaInicial = location.hash.replace("#", "") || "dashboard";
navegar(paginaInicial);
