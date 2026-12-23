
import {
    obtenerProductos,
    obtenerClientes,
    obtenerMovimientos
} from "../database/db.js";


// MOSTRAR ESTRUCTURA DEL DASHBOARD
export function renderDashboard() {
    return `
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
                <h2 id="dashboard-total-productos">0</h2>
                <small>Productos registrados</small>
            </article>

            <article class="stat-card">
                <div class="stat-icon orange">⚠</div>
                <span>Stock bajo</span>
                <h2 id="dashboard-stock-bajo">0</h2>
                <small>Productos por reponer</small>
            </article>

            <article class="stat-card">
                <div class="stat-icon purple">♙</div>
                <span>Total de clientes</span>
                <h2 id="dashboard-total-clientes">0</h2>
                <small>Clientes registrados</small>
            </article>
        </section>

        <section class="dashboard-bottom">

            <article class="panel">
                <div class="panel-header">
                    <h3>Actividad reciente</h3>
                    <span>Últimos movimientos</span>
                </div>

                <div id="dashboard-actividad" class="empty-state">
                    <div>📋</div>
                    <h4>Cargando actividad...</h4>
                    <p>Estamos consultando los movimientos.</p>
                </div>
            </article>

            <article class="panel">
                <div class="panel-header">
                    <h3>Resumen de inventario</h3>
                    <span>Estado actual</span>
                </div>

               <div class="dashboard-inventory-summary">

                    <div class="inventory-summary-item disponibles">
                        <div>
                            <span>Productos disponibles</span>
                            <strong id="dashboard-disponibles">0</strong>
                        </div>

                        <button
                            type="button"
                            class="btn-secondary"
                            id="btnVerDisponibles"
                        >
                            Ver productos
                        </button>
                    </div>

                    <div class="inventory-summary-item sin-stock">
                        <div>
                            <span>Productos sin stock</span>
                            <strong id="dashboard-sin-stock">0</strong>
                        </div>

                        <button
                            type="button"
                            class="btn-secondary"
                            id="btnVerSinStock"
                        >
                            Ver productos
                        </button>
                    </div>

                </div>

        </section>

        <!-- ACCESOS RÁPIDOS -->
        <section class="dashboard-panel panel">

            <div class="panel-header">
                <h3>Accesos rápidos</h3>
                <span>Acciones frecuentes</span>
            </div>

            <div class="dashboard-quick-actions">

                <button
                    type="button"
                    class="quick-action-btn"
                    id="btnDashboardNuevoProducto"
                >
                    <span class="quick-action-icon producto">＋</span>

                    <span>
                        <strong>Registrar producto</strong>
                        <small>Agregar un nuevo producto al inventario</small>
                    </span>

                    <span class="quick-action-arrow">→</span>
                </button>

                <button
                    type="button"
                    class="quick-action-btn"
                    id="btnDashboardAgregarStock"
                >
                    <span class="quick-action-icon stock">📦</span>

                    <span>
                        <strong>Registrar entrada</strong>
                        <small>Agregar unidades al inventario</small>
                    </span>

                    <span class="quick-action-arrow">→</span>
                </button>

            </div>

        </section>
                <!-- VENTANA DE PRODUCTOS DISPONIBLES -->
        <div class="dashboard-modal" id="modalProductosDisponibles" hidden>
            <div class="dashboard-modal-content">
                <div class="dashboard-modal-header">
                    <div>
                        <h3>Productos disponibles</h3>
                        <p>Productos que tienen stock actualmente.</p>
                    </div>
                    <button type="button" class="dashboard-modal-close" data-cerrar-modal-dashboard>×</button>
                </div>

                <div id="listaProductosDisponibles"></div>
            </div>
        </div>

        <!-- VENTANA DE PRODUCTOS SIN STOCK -->
        <div class="dashboard-modal" id="modalProductosSinStock" hidden>
            <div class="dashboard-modal-content">
                <div class="dashboard-modal-header">
                    <div>
                        <h3>Productos sin stock</h3>
                        <p>Productos que necesitan reposición.</p>
                    </div>
                    <button type="button" class="dashboard-modal-close" data-cerrar-modal-dashboard>×</button>
                </div>

                <div id="listaProductosSinStock"></div>
            </div>
        </div>
    `;
}


// CARGAR INFORMACIÓN REAL
export async function iniciarDashboard() {
        // CERRAR VENTANAS DEL DASHBOARD
    document.querySelectorAll("[data-cerrar-modal-dashboard]")
        .forEach(boton => {
            boton.onclick = () => {
                boton.closest(".dashboard-modal").hidden = true;
            };
        });

    // CERRAR AL HACER CLIC FUERA DE LA VENTANA
    document.querySelectorAll(".dashboard-modal")
        .forEach(modal => {
            modal.onclick = evento => {
                if (evento.target === modal) {
                    modal.hidden = true;
                }
            };
        });
        // ACCESO RÁPIDO: REGISTRAR PRODUCTO
    document.getElementById("btnDashboardNuevoProducto")
        ?.addEventListener("click", () => {
            document.dispatchEvent(
                new CustomEvent("paintstock:abrir-nuevo-producto")
            );
        });

    // ACCESO RÁPIDO: AGREGAR STOCK
    document.getElementById("btnDashboardAgregarStock")
        ?.addEventListener("click", () => {
            document.dispatchEvent(
                new CustomEvent("paintstock:agregar-stock")
            );
        });
            // VER PRODUCTOS DISPONIBLES
    document.getElementById("btnVerDisponibles")
        ?.addEventListener("click", () => {
            mostrarProductosEnModal(
                "modalProductosDisponibles",
                "listaProductosDisponibles",
                window.productosDashboardDisponibles
            );
        });

    // VER PRODUCTOS SIN STOCK
    document.getElementById("btnVerSinStock")
        ?.addEventListener("click", () => {
            mostrarProductosEnModal(
                "modalProductosSinStock",
                "listaProductosSinStock",
                window.productosDashboardSinStock
            );
        });
    try {
        const [
            productos,
            clientes,
            movimientos
        ] = await Promise.all([
            obtenerProductos(),
            obtenerClientes(),
            obtenerMovimientos()
        ]);

        // CALCULAR ESTADÍSTICAS
        const productosStockBajo = productos.filter(producto =>
            Number(producto.stock) <= Number(producto.stockMinimo)
        );

        const productosDisponibles = productos.filter(producto =>
            Number(producto.stock) > 0
        );

        const productosSinStock = productos.filter(producto =>
            Number(producto.stock) <= 0
        );
                // GUARDAR LISTAS PARA LAS VENTANAS DEL DASHBOARD
        window.productosDashboardDisponibles = productosDisponibles;
        window.productosDashboardSinStock = productosSinStock;

        // ACTUALIZAR TARJETAS
        document.getElementById("dashboard-total-productos").textContent =
            productos.length;

        document.getElementById("dashboard-stock-bajo").textContent =
            productosStockBajo.length;

        document.getElementById("dashboard-total-clientes").textContent =
            clientes.length;

        document.getElementById("dashboard-disponibles").textContent =
            productosDisponibles.length;

        document.getElementById("dashboard-sin-stock").textContent =
            productosSinStock.length;

        // MOSTRAR ACTIVIDAD RECIENTE
        mostrarActividadReciente(movimientos);

    } catch (error) {
        console.error("Error al cargar el Dashboard:", error);

        const actividad = document.getElementById("dashboard-actividad");

        if (actividad) {
            actividad.innerHTML = `
                <div>⚠️</div>
                <h4>No se pudo cargar la información</h4>
                <p>Intenta actualizar la aplicación.</p>
            `;
        }
    }
}

// MOSTRAR LOS ÚLTIMOS MOVIMIENTOS
function mostrarActividadReciente(movimientos) {
    const contenedor = document.getElementById("dashboard-actividad");

    if (!movimientos.length) {
        contenedor.innerHTML = `
            <div>📋</div>
            <h4>Sin actividad todavía</h4>
            <p>Los movimientos de tu inventario aparecerán aquí.</p>
        `;
        return;
    }

    const recientes = movimientos.slice(0, 5);

    contenedor.className = "dashboard-activity-list";

    contenedor.innerHTML = recientes.map(movimiento => {
        const esEntrada = movimiento.tipo === "Entrada";

        const fecha = new Date(movimiento.fecha).toLocaleString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });

        return `
            <div class="dashboard-activity-item">
                <div class="activity-icon ${esEntrada ? "entrada" : "venta"}">
                    ${esEntrada ? "↙" : "↗"}
                </div>

                <div class="activity-info">
                    <strong>${movimiento.productoNombre || "Producto"}</strong>
                    <span>${movimiento.tipo} · ${fecha}</span>
                </div>

                <strong class="activity-quantity ${esEntrada ? "entrada" : "venta"}">
                    ${esEntrada ? "+" : "-"}${movimiento.cantidad}
                </strong>
            </div>
        `;
    }).join("");
}
// MOSTRAR PRODUCTOS EN LAS VENTANAS DEL DASHBOARD
function mostrarProductosEnModal(idModal, idLista, productos) {
    const modal = document.getElementById(idModal);
    const lista = document.getElementById(idLista);

    if (!modal || !lista) return;

    if (!productos || productos.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <div>📦</div>
                <h4>No hay productos</h4>
                <p>No se encontraron productos en esta lista.</p>
            </div>
        `;
    } else {
        lista.innerHTML = productos.map(producto => `
            <div class="dashboard-product-item">
                <div class="dashboard-product-info">
                    <strong>${escaparHTML(producto.nombre || "Sin nombre")}</strong>
                    <span>
                        Código: ${escaparHTML(producto.codigo || "Sin código")}
                        · ${escaparHTML(producto.categoria || "Sin categoría")}
                    </span>
                </div>

                <strong class="dashboard-product-stock">
                    ${Number(producto.stock) || 0} unidades
                </strong>
            </div>
        `).join("");
    }

    modal.hidden = false;
}

// EVITAR QUE LOS DATOS DE PRODUCTOS INTERPRETEN HTML
function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}