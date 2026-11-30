import {
    obtenerFacturas,
    guardarFactura,
    eliminarFactura
} from "../database/db.js";

// ==========================================
// UTILIDADES
// ==========================================

function escaparHTML(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[caracter]));
}

function formatoMoneda(valor) {
    return Number(valor || 0).toLocaleString("es-PE", {
        style: "currency",
        currency: "PEN"
    });
}

function obtenerFechaHoy() {
    const fecha = new Date();

    const año = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${año}-${mes}-${dia}`;
}

function formatearFecha(fecha) {
    if (!fecha) return "-";

    const [año, mes, dia] = fecha.split("-");

    return `${dia}/${mes}/${año}`;
}

function calcularEstado(factura) {
    const saldo = Number(factura.montoTotal) -
                 Number(factura.montoPagado || 0);

    if (saldo <= 0) {
        return {
            texto: "Pagada",
            clase: "factura-pagada"
        };
    }

    const hoy = obtenerFechaHoy();
    const vencimiento = factura.fechaVencimiento;

    if (vencimiento < hoy) {
        return {
            texto: "Vencida",
            clase: "factura-vencida"
        };
    }

    if (vencimiento === hoy) {
        return {
            texto: "Vence hoy",
            clase: "factura-hoy"
        };
    }

    const fechaHoyUTC = new Date(`${hoy}T00:00:00Z`);
    const fechaVencimientoUTC = new Date(`${vencimiento}T00:00:00Z`);

    const diferencia = Math.ceil(
        (fechaVencimientoUTC - fechaHoyUTC) / (1000 * 60 * 60 * 24)
    );

    if (diferencia <= 7) {
        return {
            texto: `Vence en ${diferencia} días`,
            clase: "factura-proxima"
        };
    }

    return {
        texto: "Pendiente",
        clase: "factura-pendiente"
    };
}


// ==========================================
// RENDERIZAR PÁGINA
// ==========================================

export function renderFacturas() {
    return `
        <section class="pagina-facturas">

            <div class="facturas-header">
            

                <button class="btn-primary" id="btn-nueva-factura">
                    + Registrar factura
                </button>
            </div>

            <div class="facturas-estadisticas">

                <div class="factura-stat">
                    <span>Total pendiente</span>
                    <strong id="stat-saldo-pendiente">S/ 0.00</strong>
                </div>

                <div class="factura-stat">
                    <span>Facturas pendientes</span>
                    <strong id="stat-pendientes">0</strong>
                </div>

                <div class="factura-stat factura-stat-alerta">
                    <span>Próximas a vencer</span>
                    <strong id="stat-proximas">0</strong>
                </div>

                <div class="factura-stat factura-stat-vencida">
                    <span>Facturas vencidas</span>
                    <strong id="stat-vencidas">0</strong>
                </div>

            </div>

            <div class="facturas-contenedor">

                <div class="facturas-toolbar">
                    <input
                        type="text"
                        id="buscar-factura"
                        placeholder="Buscar proveedor o número de factura..."
                >
            </div>

            <div class="facturas-pestanas">
                <button type="button" class="factura-tab activa" data-vista="pendientes">
                    Facturas por pagar
                </button>

                <button type="button" class="factura-tab" data-vista="pagadas">
                    Facturas pagadas
                </button>
            </div>

                <div class="facturas-tabla-scroll">
                    <table class="tabla-facturas">

                        <thead>
                            <tr>
                                <th>Proveedor</th>
                                <th>N.º factura</th>
                                <th>Emisión</th>
                                <th>Vencimiento</th>
                                <th>Total</th>
                                <th>Pagado</th>
                                <th>Saldo</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>

                        <tbody id="tabla-facturas-body">
                            <tr>
                                <td colspan="9">Cargando facturas...</td>
                            </tr>
                        </tbody>

                    </table>
                </div>

            </div>

        </section>

        <div id="modal-factura" class="modal-overlay-factura oculto">

            <div class="modal-factura">

                <div class="modal-factura-header">
                    <div>
                        <h2 id="titulo-modal-factura">Registrar factura</h2>
                        <p>Completa los datos de la factura.</p>
                    </div>

                    <button
                        type="button"
                        class="btn-cerrar-factura"
                        id="cerrar-modal-factura"
                    >&times;</button>
                </div>

                <form id="form-factura">

                    <input type="hidden" id="factura-id">

                    <div class="form-factura-grid">

                        <div class="campo-factura campo-factura-completo">
                            <label for="factura-proveedor">Proveedor *</label>
                            <input
                                type="text"
                                id="factura-proveedor"
                                maxlength="150"
                                placeholder="Nombre del proveedor"
                                required
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="factura-numero">Número de factura *</label>
                            <input
                                type="text"
                                id="factura-numero"
                                maxlength="50"
                                placeholder="Ej. F001-000123"
                                required
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="factura-emision">Fecha de emisión *</label>
                            <input
                                type="date"
                                id="factura-emision"
                                required
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="factura-vencimiento">Fecha de vencimiento *</label>
                            <input
                                type="date"
                                id="factura-vencimiento"
                                required
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="factura-total">Monto total (S/) *</label>
                            <input
                                type="number"
                                id="factura-total"
                                min="0.01"
                                step="0.01"
                                placeholder="0.00"
                                required
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="factura-pagado">Monto pagado (S/)</label>
                            <input
                                type="number"
                                id="factura-pagado"
                                min="0"
                                step="0.01"
                                value="0"
                                readonly
                            >
                        </div>

                        <div class="campo-factura campo-factura-completo">
                            <label for="factura-observaciones">Observaciones</label>
                            <textarea
                                id="factura-observaciones"
                                rows="3"
                                maxlength="500"
                                placeholder="Detalles adicionales..."
                            ></textarea>
                        </div>

                    </div>

                    <div class="factura-saldo-preview">
                        <span>Saldo pendiente:</span>
                        <strong id="factura-saldo-preview">S/ 0.00</strong>
                    </div>

                    <div class="modal-factura-acciones">
                        <button
                            type="button"
                            class="btn-cancelar-factura"
                            id="cancelar-factura"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            class="btn-primary"
                            id="btn-guardar-factura"
                        >
                            Guardar factura
                        </button>
                    </div>

                </form>

            </div>
        </div>

        <!-- MODAL REGISTRAR PAGO -->
        <div id="modal-pago-factura" class="modal-overlay-factura oculto">

            <div class="modal-factura">

                <div class="modal-factura-header">
                    <div>
                        <h2>Registrar pago</h2>
                        <p id="pago-info-factura"></p>
                    </div>

                    <button
                        type="button"
                        class="btn-cerrar-factura"
                        id="cerrar-modal-pago"
                    >&times;</button>
                </div>

                <form id="form-pago-factura">

                    <input type="hidden" id="pago-factura-id">

                    <div class="form-factura-grid">

                        <div class="campo-factura">
                            <label for="pago-monto">Monto del pago (S/) *</label>
                            <input
                                type="number"
                                id="pago-monto"
                                min="0.01"
                                step="0.01"
                                required
                                placeholder="0.00"
                            >
                        </div>

                        <div class="campo-factura">
                            <label for="pago-fecha">Fecha del pago *</label>
                            <input
                                type="date"
                                id="pago-fecha"
                                required
                            >
                        </div>

                        <div class="campo-factura campo-factura-completo">
                            <label for="pago-observaciones">Observaciones</label>
                            <textarea
                                id="pago-observaciones"
                                rows="3"
                                maxlength="300"
                                placeholder="Ej. Pago en efectivo, transferencia..."
                            ></textarea>
                        </div>

                    </div>

                    <div class="factura-saldo-preview">
                        <span>Saldo restante después del pago:</span>
                        <strong id="pago-saldo-preview">S/ 0.00</strong>
                    </div>

                    <div class="modal-factura-acciones">

                        <button
                            type="button"
                            class="btn-cancelar-factura"
                            id="cancelar-modal-pago"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            class="btn-primary"
                        >
                            Guardar pago
                        </button>

                    </div>

                </form>

            </div>

        </div>
        <!-- MODAL HISTORIAL DE PAGOS -->
<div id="modal-historial-pagos" class="modal-overlay-factura oculto">

    <div class="modal-factura">

        <div class="modal-factura-header">
            <div>
                <h2>Historial de pagos</h2>
                <p id="historial-info-factura"></p>
            </div>

            <button
                type="button"
                class="btn-cerrar-factura"
                id="cerrar-historial-pagos"
            >&times;</button>
        </div>

        <div class="historial-resumen">
            <p>Total de la factura: <strong id="historial-total"></strong></p>
            <p>Total pagado: <strong id="historial-pagado"></strong></p>
            <p>Saldo pendiente: <strong id="historial-saldo"></strong></p>
        </div>

        <div id="historial-lista-pagos">
            <p>Todavía no hay pagos registrados.</p>
        </div>

        <div class="modal-factura-acciones">
            <button
                type="button"
                class="btn-cancelar-factura"
                id="cerrar-historial-pagos-final"
            >
                Cerrar
            </button>
        </div>

    </div>

</div>


    `;
}


// ==========================================
// INICIAR FUNCIONALIDAD
// ==========================================

export async function iniciarFacturas() {
    const cuerpoTabla = document.getElementById("tabla-facturas-body");
    const modal = document.getElementById("modal-factura");
    const formulario = document.getElementById("form-factura");
    const modalPago = document.getElementById("modal-pago-factura");
    const formularioPago = document.getElementById("form-pago-factura");
    const modalHistorial = document.getElementById("modal-historial-pagos");

    let facturas = [];
    let vistaActual = "pendientes";


    // CARGAR FACTURAS
    async function cargarFacturas() {
        try {
            facturas = await obtenerFacturas();

            actualizarEstadisticas();
            mostrarFacturas();

        } catch (error) {
            console.error("Error al cargar facturas:", error);

            cuerpoTabla.innerHTML = `
                <tr>
                    <td colspan="9">
                        No se pudieron cargar las facturas.
                    </td>
                </tr>
            `;
        }
    }

    // ACTUALIZAR ESTADÍSTICAS
    function actualizarEstadisticas() {
        let saldoTotal = 0;
        let pendientes = 0;
        let proximas = 0;
        let vencidas = 0;

        facturas.forEach(factura => {
            const saldo = Number(factura.montoTotal) -
                         Number(factura.montoPagado || 0);

            const estado = calcularEstado(factura);

            if (saldo > 0) {
                saldoTotal += saldo;
                pendientes++;
            }

            if (estado.clase === "factura-proxima" ||
                estado.clase === "factura-hoy") {
                proximas++;
            }

            if (estado.clase === "factura-vencida") {
                vencidas++;
            }
        });

        document.getElementById("stat-saldo-pendiente").textContent =
            formatoMoneda(saldoTotal);

        document.getElementById("stat-pendientes").textContent =
            pendientes;

        document.getElementById("stat-proximas").textContent =
            proximas;

        document.getElementById("stat-vencidas").textContent =
            vencidas;
    }

    // MOSTRAR TABLA
    function mostrarFacturas() {
        const busqueda = document
            .getElementById("buscar-factura")
            .value
            .trim()
            .toLowerCase();

    const filtradas = facturas.filter(factura => {
        const saldo = Number(factura.montoTotal) -
                    Number(factura.montoPagado || 0);

        const estaPagada = saldo <= 0;

        const coincideVista = vistaActual === "pagadas"
            ? estaPagada
            : !estaPagada;

        const coincideBusqueda =
            factura.proveedor.toLowerCase().includes(busqueda) ||
            factura.numeroFactura.toLowerCase().includes(busqueda);

        return coincideVista && coincideBusqueda;
    });

        if (filtradas.length === 0) {
            cuerpoTabla.innerHTML = `
                <tr>
                    <td colspan="9" class="facturas-vacio">
                        ${
                            facturas.length === 0
                                ? (vistaActual === "pagadas"
                                 ? "Todavía no hay facturas pagadas."
                                : "No hay facturas pendientes.")
                               : "No se encontraron facturas."
                        }
                    </td>
                </tr>
            `;
            return;
        }

        filtradas.sort((a, b) =>
            a.fechaVencimiento.localeCompare(b.fechaVencimiento)
        );

        cuerpoTabla.innerHTML = filtradas.map(factura => {
            const estado = calcularEstado(factura);

            const saldo = Math.max(
                0,
                Number(factura.montoTotal) -
                Number(factura.montoPagado || 0)
            );

            return `
                <tr class="${estado.clase}">
                    <td class="factura-proveedor">
                        ${escaparHTML(factura.proveedor)}
                    </td>

                    <td>
                        ${escaparHTML(factura.numeroFactura)}
                    </td>

                    <td>
                        ${formatearFecha(factura.fechaEmision)}
                    </td>

                    <td class="factura-fecha-vencimiento">
                        ${formatearFecha(factura.fechaVencimiento)}
                    </td>

                    <td>${formatoMoneda(factura.montoTotal)}</td>

                    <td>${formatoMoneda(factura.montoPagado)}</td>

                    <td class="factura-saldo">
                        ${formatoMoneda(saldo)}
                    </td>

                    <td>
                        <span class="factura-badge ${estado.clase}">
                            ${estado.texto}
                        </span>
                    </td>

                    <td>


                    <div class="factura-acciones">

                        ${
                            saldo > 0
                            ? `
                                <button
                                    class="btn-registrar-pago"
                                    data-registrar-pago="${factura.id}"
                                >
                                    + Registrar pago
                                </button>

                                <button
                                    class="btn-marcar-pagada"
                                    data-pagar="${factura.id}"
                                >
                                    ✓ Pagado
                                </button>
                            `
                            : ""
                        }

                        <button
                            class="btn-ver-pagos"
                            data-ver-pagos="${factura.id}"
                        >
                            Ver pagos
                        </button>

                        <div class="factura-menu-contenedor">

                            <button
                                class="btn-menu-factura"
                                data-menu-factura="${factura.id}"
                                title="Más opciones"
                                type="button"
                            >
                                ⋮
                            </button>

                            <div class="menu-factura oculto">

                                <button
                                    type="button"
                                    data-editar="${factura.id}"
                                >
                                    ✏️ Editar
                                </button>

                                <button
                                    type="button"
                                    data-eliminar="${factura.id}"
                                >
                                    🗑️ Eliminar
                                </button>

                            </div>

                        </div>

                    </div>


                    </td>
                </tr>
            `;
        }).join("");
    }

    // ABRIR MODAL NUEVO
    function nuevaFactura() {
        formulario.reset();

        document.getElementById("factura-id").value = "";
        document.getElementById("factura-pagado").value = "0";
        document.getElementById("titulo-modal-factura").textContent =
            "Registrar factura";

        document.getElementById("btn-guardar-factura").textContent =
            "Guardar factura";

        document.getElementById("factura-emision").value =
            obtenerFechaHoy();

        actualizarSaldoPreview();

        modal.classList.remove("oculto");

        document.getElementById("factura-proveedor").focus();
    }

    // EDITAR FACTURA
    function editarFactura(id) {
        const factura = facturas.find(item => item.id === id);

        if (!factura) return;

        document.getElementById("factura-id").value = factura.id;
        document.getElementById("factura-proveedor").value =
            factura.proveedor;

        document.getElementById("factura-numero").value =
            factura.numeroFactura;

        document.getElementById("factura-emision").value =
            factura.fechaEmision;

        document.getElementById("factura-vencimiento").value =
            factura.fechaVencimiento;

        document.getElementById("factura-total").value =
            factura.montoTotal;

        document.getElementById("factura-pagado").value =
            factura.montoPagado || 0;

        document.getElementById("factura-observaciones").value =
            factura.observaciones || "";

        document.getElementById("titulo-modal-factura").textContent =
            "Editar factura";

        document.getElementById("btn-guardar-factura").textContent =
            "Guardar cambios";

        actualizarSaldoPreview();

        modal.classList.remove("oculto");
    }

    // CERRAR MODAL
    function cerrarModal() {
        modal.classList.add("oculto");
        formulario.reset();
    }

    // PREVISUALIZAR SALDO
    function actualizarSaldoPreview() {
        const total = Number(
            document.getElementById("factura-total").value || 0
        );

        const pagado = Number(
            document.getElementById("factura-pagado").value || 0
        );

        const saldo = Math.max(0, total - pagado);

        document.getElementById("factura-saldo-preview").textContent =
            formatoMoneda(saldo);
    }


    // GUARDAR FACTURA
    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const id = document.getElementById("factura-id").value;

        const facturaAnterior = id
            ? facturas.find(item => item.id === id)
            : null;

        if (id && !facturaAnterior) {
            alert("No se encontró la factura que deseas editar.");
            return;
        }

        const proveedor = document
            .getElementById("factura-proveedor")
            .value.trim();

        const numeroFactura = document
            .getElementById("factura-numero")
            .value.trim();

        const fechaEmision = document
            .getElementById("factura-emision")
            .value;

        const fechaVencimiento = document
            .getElementById("factura-vencimiento")
            .value;

        const montoTotal = Number(
            document.getElementById("factura-total").value
        );

        // El monto pagado se obtiene de la factura guardada.
        // Nunca se toma del campo editable del formulario.
        const montoPagado = facturaAnterior
            ? Number(facturaAnterior.montoPagado || 0)
            : 0;

        const observaciones = document
            .getElementById("factura-observaciones")
            .value.trim();

        if (!proveedor || !numeroFactura) {
            alert("Completa el proveedor y el número de factura.");
            return;
        }

        if (montoTotal <= 0) {
            alert("El monto total debe ser mayor a cero.");
            return;
        }

        if (montoTotal < montoPagado) {
            alert("El monto total no puede ser menor que lo que ya se pagó.");
            return;
        }

        if (fechaVencimiento < fechaEmision) {
            alert("La fecha de vencimiento no puede ser anterior a la emisión.");
            return;
        }

        const factura = {
            ...(facturaAnterior || {}),
            id: id || undefined,
            proveedor,
            numeroFactura,
            fechaEmision,
            fechaVencimiento,
            montoTotal,
            montoPagado,
            saldoPendiente: Math.max(0, montoTotal - montoPagado),
            observaciones,
            historialPagos: facturaAnterior?.historialPagos || []
        };

        try {
            await guardarFactura(factura);

            cerrarModal();
            await cargarFacturas();

        } catch (error) {
            console.error("Error al guardar factura:", error);
            alert("No se pudo guardar la factura.");
        }
    });

    // GUARDAR PAGO PARCIAL
formularioPago.addEventListener("submit", async evento => {
    evento.preventDefault();

    const id = document.getElementById("pago-factura-id").value;
    const monto = Number(document.getElementById("pago-monto").value);
    const fecha = document.getElementById("pago-fecha").value;
    const observaciones = document.getElementById("pago-observaciones").value.trim();

    const factura = facturas.find(item => item.id === id);

    if (!factura) return;

    const saldo = Number(factura.montoTotal) -
                  Number(factura.montoPagado || 0);

    if (monto <= 0 || monto > saldo) {
        alert("El pago debe ser mayor a cero y no puede superar el saldo pendiente.");
        return;
    }

    if (!fecha) {
        alert("Selecciona la fecha del pago.");
        return;
    }

    const historialPagos = factura.historialPagos || [];

    historialPagos.push({
        id: crypto.randomUUID(),
        monto,
        fecha,
        observaciones
    });

    try {
        await guardarFactura({
            ...factura,
            montoPagado: Number(factura.montoPagado || 0) + monto,
            saldoPendiente: Math.max(0, saldo - monto),
            historialPagos
        });

        modalPago.classList.add("oculto");
        formularioPago.reset();

        await cargarFacturas();

        alert("Pago registrado correctamente.");

    } catch (error) {
        console.error("Error al registrar pago:", error);
        alert("No se pudo registrar el pago.");
    }
});
// MOSTRAR HISTORIAL DE PAGOS
function mostrarHistorialPagos(id) {
    const factura = facturas.find(item => item.id === id);

    if (!factura) return;

    const pagos = factura.historialPagos || [];

    const total = Number(factura.montoTotal);
    const pagado = Number(factura.montoPagado || 0);
    const saldo = Math.max(0, total - pagado);

    document.getElementById("historial-info-factura").textContent =
        `${factura.proveedor} - ${factura.numeroFactura}`;

    document.getElementById("historial-total").textContent =
        formatoMoneda(total);

    document.getElementById("historial-pagado").textContent =
        formatoMoneda(pagado);

    document.getElementById("historial-saldo").textContent =
        formatoMoneda(saldo);

    const lista = document.getElementById("historial-lista-pagos");

    if (pagos.length === 0) {
        lista.innerHTML = `
            <p class="facturas-vacio">
                No hay pagos detallados registrados para esta factura.
            </p>
        `;
    } else {
        const pagosOrdenados = [...pagos].sort((a, b) =>
            b.fecha.localeCompare(a.fecha)
        );

        lista.innerHTML = `
            <div class="historial-tabla-scroll">
                <table class="tabla-facturas">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Monto pagado</th>
                            <th>Observaciones</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${pagosOrdenados.map(pago => `
                            <tr>
                                <td>${formatearFecha(pago.fecha)}</td>
                                <td>${formatoMoneda(pago.monto)}</td>
                                <td>${escaparHTML(pago.observaciones || "-")}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    modalHistorial.classList.remove("oculto");
}
    // EVENTOS
    // CAMBIAR ENTRE FACTURAS PENDIENTES Y PAGADAS
    document.querySelectorAll(".factura-tab").forEach(boton => {
        boton.addEventListener("click", () => {
            vistaActual = boton.dataset.vista;

            document.querySelectorAll(".factura-tab").forEach(tab => {
                tab.classList.toggle(
                    "activa",
                    tab.dataset.vista === vistaActual
                );
            });

            mostrarFacturas();
        });
    });
    document.getElementById("btn-nueva-factura")
        .addEventListener("click", nuevaFactura);

    document.getElementById("cerrar-modal-factura")
        .addEventListener("click", cerrarModal);

    document.getElementById("cancelar-factura")
        .addEventListener("click", cerrarModal);
    // CERRAR MODAL DE PAGO
function cerrarModalPago() {
    modalPago.classList.add("oculto");
    formularioPago.reset();
}

document.getElementById("cerrar-modal-pago")
    .addEventListener("click", cerrarModalPago);

document.getElementById("cancelar-modal-pago")
    .addEventListener("click", cerrarModalPago);

// CERRAR HISTORIAL DE PAGOS
function cerrarHistorialPagos() {
    modalHistorial.classList.add("oculto");
}

document.getElementById("cerrar-historial-pagos")
    .addEventListener("click", cerrarHistorialPagos);

document.getElementById("cerrar-historial-pagos-final")
    .addEventListener("click", cerrarHistorialPagos);

// ACTUALIZAR SALDO PREVIO AL GUARDAR EL PAGO
document.getElementById("pago-monto")
    .addEventListener("input", () => {
        const id = document.getElementById("pago-factura-id").value;
        const factura = facturas.find(item => item.id === id);

        if (!factura) return;

        const saldo = Number(factura.montoTotal) -
                      Number(factura.montoPagado || 0);

        const pago = Number(
            document.getElementById("pago-monto").value || 0
        );

        document.getElementById("pago-saldo-preview").textContent =
            formatoMoneda(Math.max(0, saldo - pago));
    });

    document.getElementById("buscar-factura")
        .addEventListener("input", mostrarFacturas);

    document.getElementById("factura-total")
        .addEventListener("input", actualizarSaldoPreview);

    document.getElementById("factura-pagado")
        .addEventListener("input", actualizarSaldoPreview);

    // EDITAR Y ELIMINAR
    cuerpoTabla.addEventListener("click", async evento => {

        // ABRIR Y CERRAR EL MENU DE OPCIONES
        const botonMenu = evento.target.closest("[data-menu-factura]");

        if (botonMenu) {
            const contenedor = botonMenu.closest(".factura-menu-contenedor");
            const menu = contenedor.querySelector(".menu-factura");

            const estabaAbierto = !menu.classList.contains("oculto");

            document.querySelectorAll(".menu-factura").forEach(item => {
                item.classList.add("oculto");
            });

            if (!estabaAbierto) {
                menu.classList.remove("oculto");
            }

            return;
        }

        const botonEditar = evento.target.closest("[data-editar]");
        const botonVerPagos = evento.target.closest("[data-ver-pagos]");

if (botonVerPagos) {
    mostrarHistorialPagos(botonVerPagos.dataset.verPagos);
    return;
}
        const botonEliminar = evento.target.closest("[data-eliminar]");
        const botonRegistrarPago = evento.target.closest("[data-registrar-pago]");

if (botonRegistrarPago) {
    const id = botonRegistrarPago.dataset.registrarPago;

    const factura = facturas.find(item => item.id === id);

    if (!factura) return;

    const saldo = Number(factura.montoTotal) -
                  Number(factura.montoPagado || 0);

    document.getElementById("pago-factura-id").value = factura.id;

    document.getElementById("pago-info-factura").textContent =
        `${factura.proveedor} - ${factura.numeroFactura}`;

    document.getElementById("pago-monto").value = "";
    document.getElementById("pago-monto").max = saldo;

    document.getElementById("pago-fecha").value = obtenerFechaHoy();

    document.getElementById("pago-observaciones").value = "";

    document.getElementById("pago-saldo-preview").textContent =
        formatoMoneda(saldo);

    modalPago.classList.remove("oculto");

    document.getElementById("pago-monto").focus();

    return;
}


const botonPagar = evento.target.closest("[data-pagar]");

if (botonPagar) {
    const id = botonPagar.dataset.pagar;

    const factura = facturas.find(item => item.id === id);

    if (!factura) return;

    const saldoRestante = Number(
        factura.saldoPendiente ??
        (Number(factura.montoTotal) - Number(factura.montoPagado || 0))
    );

    if (saldoRestante <= 0) {
        alert("Esta factura ya está pagada.");
        return;
    }

    const confirmar = confirm(
        `¿Confirmas que deseas registrar el pago completo de S/ ${saldoRestante.toFixed(2)} de la factura ${factura.numeroFactura} de ${factura.proveedor}?`
    );

    if (!confirmar) return;

    try {
        const nuevoPago = {
            id: crypto.randomUUID(),
            monto: saldoRestante,
            fecha: obtenerFechaHoy(),
            observaciones: "Pago completo"
        };

        const historialPagos = [
            ...(factura.historialPagos || []),
            nuevoPago
        ];

        await guardarFactura({
            ...factura,
            montoPagado: Number(factura.montoTotal),
            saldoPendiente: 0,
            historialPagos
        });

        await cargarFacturas();

        alert("Factura marcada como pagada correctamente.");

    } catch (error) {
        console.error("Error al marcar factura como pagada:", error);
        alert("No se pudo actualizar la factura.");
    }

    return;
}


        if (botonEditar) {
            editarFactura(botonEditar.dataset.editar);
        }

        if (botonEliminar) {
            const id = botonEliminar.dataset.eliminar;

            const factura = facturas.find(item => item.id === id);

            if (!factura) return;

            const confirmar = confirm(
                `¿Deseas eliminar la factura de ${factura.proveedor} (${factura.numeroFactura})?`
            );

            if (!confirmar) return;

            try {
                await eliminarFactura(id);
                await cargarFacturas();

            } catch (error) {
                console.error("Error al eliminar factura:", error);
                alert("No se pudo eliminar la factura.");
            }
        }
    });

    // CERRAR EL MENU AL HACER CLIC FUERA
    document.addEventListener("click", (evento) => {
        if (!evento.target.closest(".factura-menu-contenedor")) {
            document.querySelectorAll(".menu-factura").forEach(menu => {
                menu.classList.add("oculto");
            });
        }
    });


    // CARGA INICIAL
    await cargarFacturas();
}