
import { obtenerMovimientos } from "../database/db.js";

// ==========================================
// PAINTSTOCK - MÓDULO DE MOVIMIENTOS
// ==========================================

export function renderMovimientos() {
    return `
        <section class="inventory-page">

            <div class="page-heading">
                <div>
                    <h2>Historial de movimientos</h2>
                    <p>Consulta las entradas, ventas y ajustes de tu inventario.</p>
                </div>
            </div>

            <section class="stats-grid">
                <article class="stat-card">
                    <div class="stat-icon blue">⇄</div>
                    <span>Total de movimientos</span>
                    <h2 id="movimientos-total">0</h2>
                    <small>Registros realizados</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon green">↓</div>
                    <span>Ventas</span>
                    <h2 id="movimientos-ventas">0</h2>
                    <small>Salidas por venta</small>
                </article>

                <article class="stat-card">
                    <div class="stat-icon orange">↑</div>
                    <span>Entradas</span>
                    <h2 id="movimientos-entradas">0</h2>
                    <small>Ingresos de productos</small>
                </article>
            </section>

            <section class="panel">
                <div class="panel-header">
                    <h3>Registro de actividad</h3>
                </div>

                <div class="table-container">
                    <table class="inventory-table">
                        <thead>
                            <tr>
                                <th>Fecha y hora</th>
                                <th>Producto</th>
                                <th>Código escaneado</th>
                                <th>Tipo</th>
                                <th>Cantidad</th>
                                <th>Stock anterior</th>
                                <th>Stock nuevo</th>
                            </tr>
                        </thead>

                        <tbody id="tabla-movimientos">
                            <tr>
                                <td colspan="7">Cargando movimientos...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>

        </section>
    `;
}

// ==========================================
// INICIAR MÓDULO
// ==========================================

export async function iniciarMovimientos() {
    const tabla = document.getElementById("tabla-movimientos");

    try {
        const movimientos = await obtenerMovimientos();

        document.getElementById("movimientos-total").textContent =
            movimientos.length;

        document.getElementById("movimientos-ventas").textContent =
            movimientos.filter(m => m.tipo === "Venta").length;

        document.getElementById("movimientos-entradas").textContent =
            movimientos.filter(m => m.tipo === "Entrada").length;

        if (movimientos.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="7">
                        Todavía no hay movimientos registrados.
                    </td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = movimientos.map(movimiento => {
            const fecha = new Date(movimiento.fecha);

            const fechaFormato = fecha.toLocaleDateString("es-PE");
            const horaFormato = fecha.toLocaleTimeString("es-PE", {
                hour: "2-digit",
                minute: "2-digit"
            });

            return `
                <tr>
                    <td>
                        ${fechaFormato}
                        <br>
                        <small>${horaFormato}</small>
                    </td>

                    <td>${escaparHTML(movimiento.productoNombre || "Producto")}</td>

                    <td>${escaparHTML(movimiento.codigoEscaneado || "-")}</td>

                    <td>${escaparHTML(movimiento.tipo || "-")}</td>

                    <td>${Number(movimiento.cantidad) || 0}</td>

                    <td>${Number(movimiento.stockAnterior) || 0}</td>

                    <td>${Number(movimiento.stockNuevo) || 0}</td>
                </tr>
            `;
        }).join("");

    } catch (error) {
        console.error("Error al cargar movimientos:", error);

        tabla.innerHTML = `
            <tr>
                <td colspan="7">
                    No se pudieron cargar los movimientos.
                </td>
            </tr>
        `;
    }
}

// ==========================================
// PROTEGER TEXTO HTML
// ==========================================

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}
