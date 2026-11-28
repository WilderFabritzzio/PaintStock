
import {
    obtenerClientes,
    guardarCliente,
    eliminarCliente
} from "../database/db.js";

export function renderClientes() {
    return `
        <section class="inventory-page">

            <div class="page-heading">
                <div>
                    <h2>Clientes</h2>
                    <p>Registra y consulta los datos de tus clientes habituales.</p>
                </div>

                <button class="btn-primary" id="btnNuevoCliente">
                    + Nuevo cliente
                </button>
            </div>

            <div class="inventory-stats">
                <article class="stat-card">
                    <span>Total de clientes</span>
                    <h3 id="totalClientes">0</h3>
                </article>

                <article class="stat-card">
                    <span>Personas</span>
                    <h3 id="totalPersonas">0</h3>
                </article>

                <article class="stat-card">
                    <span>Empresas</span>
                    <h3 id="totalEmpresas">0</h3>
                </article>
            </div>

            <div class="inventory-toolbar">
                <input
                    type="search"
                    id="buscarCliente"
                    placeholder="Buscar por nombre o RUC..."
                >
            </div>

            <div class="inventory-table-container">
                <table class="inventory-table">
                    <thead>
                        <tr>
                            <th>Nombre / Razón social</th>
                            <th>Tipo</th>
                            <th>RUC</th>
                            <th>Teléfono</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaClientes">
                        <tr>
                            <td colspan="5">Cargando clientes...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

        <div id="modalCliente" class="modal-overlay" hidden>
            <div class="modal-producto">

                <div class="modal-header">
                    <div>
                        <h2 id="tituloModalCliente">Nuevo cliente</h2>
                        <p>Completa los datos del cliente.</p>
                    </div>

                    <button type="button" id="cerrarModalCliente" class="btn-cerrar">
                        ×
                    </button>
                </div>

                <form id="formCliente">

                    <div class="form-grid">

                        <div class="form-group">
                            <label for="nombreCliente">Nombre / Razón social *</label>
                            <input
                                id="nombreCliente"
                                name="nombreCliente"
                                required
                                maxlength="120"
                            >
                        </div>

                        <div class="form-group">
                            <label for="tipoCliente">Tipo de cliente *</label>
                            <select id="tipoCliente" name="tipoCliente" required>
                                <option value="">Seleccionar</option>
                                <option value="Persona">Persona</option>
                                <option value="Empresa">Empresa</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="rucCliente">RUC (opcional)</label>
                            <input
                                id="rucCliente"
                                name="rucCliente"
                                type="text"
                                inputmode="numeric"
                                maxlength="11"
                                placeholder="Ej. 20123456789"
                            >
                        </div>

                        <div class="form-group">
                            <label for="telefonoCliente">Teléfono (opcional)</label>
                            <input
                                id="telefonoCliente"
                                name="telefonoCliente"
                                type="tel"
                                maxlength="20"
                            >
                        </div>

                        <div class="form-group">
                            <label for="direccionCliente">Dirección (opcional)</label>
                            <input
                                id="direccionCliente"
                                name="direccionCliente"
                                maxlength="180"
                            >
                        </div>

                        <div class="form-group">
                            <label for="observacionesCliente">Observaciones</label>
                            <input
                                id="observacionesCliente"
                                name="observacionesCliente"
                                maxlength="250"
                                placeholder="Información adicional..."
                            >
                        </div>

                    </div>

                    <div class="modal-actions">
                        <button
                            type="button"
                            id="cancelarCliente"
                            class="btn-secondary"
                        >
                            Cancelar
                        </button>

                        <button type="submit" class="btn-primary">
                            Guardar cliente
                        </button>
                    </div>

                </form>
            </div>
        </div>
    `;
}

export async function iniciarClientes() {
    const modal = document.getElementById("modalCliente");
    const formulario = document.getElementById("formCliente");
    const tabla = document.getElementById("tablaClientes");

    let clientes = [];
    let clienteEditando = null;

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);
    }

    async function actualizarClientes() {
        clientes = await obtenerClientes();

        const busqueda = document
            .getElementById("buscarCliente")
            .value.toLowerCase()
            .trim();

        const filtrados = clientes.filter(cliente =>
            cliente.nombre.toLowerCase().includes(busqueda) ||
            cliente.ruc.includes(busqueda)
        );

        document.getElementById("totalClientes").textContent =
            clientes.length;

        document.getElementById("totalPersonas").textContent =
            clientes.filter(cliente => cliente.tipo === "Persona").length;

        document.getElementById("totalEmpresas").textContent =
            clientes.filter(cliente => cliente.tipo === "Empresa").length;

        if (filtrados.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="5">No se encontraron clientes.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = filtrados.map(cliente => `
            <tr>
                <td>${escaparHTML(cliente.nombre)}</td>
                <td>${escaparHTML(cliente.tipo)}</td>
                <td>${escaparHTML(cliente.ruc || "—")}</td>
                <td>${escaparHTML(cliente.telefono || "—")}</td>
                <td>
                    <button
                        type="button"
                        class="btn-editar"
                        data-editar="${escaparHTML(cliente.id)}"
                    >
                        Editar
                    </button>

                    <button
                        type="button"
                        class="btn-eliminar"
                        data-eliminar="${escaparHTML(cliente.id)}"
                    >
                        Eliminar
                    </button>
                </td>
            </tr>
        `).join("");
    }

    function abrirModal(cliente = null) {
        clienteEditando = cliente;
        formulario.reset();

        document.getElementById("tituloModalCliente").textContent =
            cliente ? "Editar cliente" : "Nuevo cliente";

        if (cliente) {
            formulario.nombreCliente.value = cliente.nombre;
            formulario.tipoCliente.value = cliente.tipo;
            formulario.rucCliente.value = cliente.ruc;
            formulario.telefonoCliente.value = cliente.telefono;
            formulario.direccionCliente.value = cliente.direccion;
            formulario.observacionesCliente.value = cliente.observaciones;
        }

        modal.hidden = false;
    }

    function cerrarModal() {
        modal.hidden = true;
        clienteEditando = null;
        formulario.reset();
    }

    document.getElementById("btnNuevoCliente")
        .addEventListener("click", () => abrirModal());

    document.getElementById("cerrarModalCliente")
        .addEventListener("click", cerrarModal);

    document.getElementById("cancelarCliente")
        .addEventListener("click", cerrarModal);

    document.getElementById("buscarCliente")
        .addEventListener("input", actualizarClientes);

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const nombre = formulario.nombreCliente.value.trim();
        const tipo = formulario.tipoCliente.value;
        const ruc = formulario.rucCliente.value.trim();

        if (ruc && !/^\d{11}$/.test(ruc)) {
            alert("El RUC debe contener exactamente 11 dígitos.");
            return;
        }

        const rucDuplicado = ruc && clientes.some(cliente =>
            cliente.ruc === ruc &&
            cliente.id !== clienteEditando?.id
        );

        if (rucDuplicado) {
            alert("Ya existe un cliente registrado con ese RUC.");
            return;
        }

        const cliente = {
            id: clienteEditando?.id || crypto.randomUUID(),
            nombre,
            tipo,
            ruc,
            telefono: formulario.telefonoCliente.value.trim(),
            direccion: formulario.direccionCliente.value.trim(),
            observaciones: formulario.observacionesCliente.value.trim(),
            creadoEn: clienteEditando?.creadoEn || new Date().toISOString(),
            actualizadoEn: new Date().toISOString(),
            eliminado: false,
            estadoSincronizacion: "pendiente"
        };

        try {
            await guardarCliente(cliente);
            cerrarModal();
            await actualizarClientes();
            alert("Cliente guardado correctamente.");
        } catch (error) {
            console.error(error);
            alert("No se pudo guardar el cliente.");
        }
    });

    tabla.addEventListener("click", async evento => {
        const botonEditar = evento.target.closest("[data-editar]");
        const botonEliminar = evento.target.closest("[data-eliminar]");

        if (botonEditar) {
            const cliente = clientes.find(item =>
                item.id === botonEditar.dataset.editar
            );

            if (cliente) abrirModal(cliente);
        }

        if (botonEliminar) {
            const id = botonEliminar.dataset.eliminar;

            if (!confirm("¿Deseas eliminar este cliente?")) return;

            try {
                await eliminarCliente(id);
                await actualizarClientes();
            } catch (error) {
                console.error(error);
                alert("No se pudo eliminar el cliente.");
            }
        }
    });

    try {
        await actualizarClientes();
    } catch (error) {
        console.error(error);
        tabla.innerHTML = `
            <tr>
                <td colspan="5">Error al cargar los clientes.</td>
            </tr>
        `;
    }
}
