
import "./styles/main.css";
import { renderInventario, iniciarInventario } from "./pages/inventario.js";
import { renderClientes, iniciarClientes } from "./pages/clientes.js";
import { renderFacturas, iniciarFacturas } from "./pages/facturas.js";
import { renderMovimientos, iniciarMovimientos } from "./pages/movimientos.js";

const app = document.getElementById("app");

const paginas = {
    dashboard: {
        titulo: "Dashboard",
        descripcion: "Resumen general de tu negocio"
    },
    inventario: {
        titulo: "Inventario",
        descripcion: "Administra tus productos y existencias"
    },
    pedidos: {
        titulo: "Pedidos",
        descripcion: "Gestiona los pedidos de tus clientes"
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
    },
    reportes: {
        titulo: "Reportes",
        descripcion: "Consulta los informes de tu negocio"
    }
};

// ESTRUCTURA PRINCIPAL DE LA APLICACIÓN
function renderizarLayout() {
    app.innerHTML = `
        <div class="layout">

            <aside class="sidebar">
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

                    <a href="#pedidos" class="nav-item" data-page="pedidos">
                        <span>▣</span> Pedidos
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

                    <a href="#reportes" class="nav-item" data-page="reportes">
                        <span>▥</span> Reportes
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

            <main class="main-content">
                <header class="topbar">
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
                    <div class="stat-icon green">▣</div>
                    <span>Pedidos pendientes</span>
                    <h2>0</h2>
                    <small>Pedidos por atender</small>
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
                        <button type="button">▣ Crear pedido</button>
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

document.querySelector(".navigation").addEventListener("click", evento => {
    const enlace = evento.target.closest("[data-page]");

    if (!enlace) return;

    evento.preventDefault();

    const pagina = enlace.dataset.page;

    history.replaceState(null, "", `#${pagina}`);
    navegar(pagina);
});

// ABRIR LA PÁGINA INICIAL
const paginaInicial = location.hash.replace("#", "") || "dashboard";
navegar(paginaInicial);
