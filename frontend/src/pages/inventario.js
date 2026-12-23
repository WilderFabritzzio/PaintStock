import {
    obtenerProductos,
    guardarProducto,
    eliminarProducto,
    registrarEntrada
} from "../database/db.js";

import { Html5Qrcode } from "html5-qrcode";

// CONTROLADOR DE ACCESOS RÁPIDOS
let controladorAccesosRapidos = null;

// MOSTRAR INVENTARIO
export function renderInventario() {
    return `
        <section class="inventory-page">

            <div class="page-heading">
                <div>
                    <h2>Inventario</h2>
                    <p>Administra los productos y controla el stock de tu tienda.</p>
                </div>

                <button class="btn-primary" id="btnNuevoProducto">
                    + Nuevo producto
                </button>
                <button class="btn-secondary" id="btnAgregarStock">
                    <i class="fa-solid fa-boxes-stacked"></i>
                    Agregar stock
                </button>
            </div>

            <div class="inventory-stats">
                <article class="stat-card">
                    <span>Total de productos</span>
                    <h3 id="totalProductos">0</h3>
                </article>

                <article class="stat-card">
                    <span>Productos con stock</span>
                    <h3 id="productosConStock">0</h3>
                </article>

                <article class="stat-card">
                    <span>Stock bajo</span>
                    <h3 id="productosStockBajo">0</h3>
                </article>
            </div>

            <div class="inventory-toolbar">
                <input
                    type="search"
                    id="buscarProducto"
                    placeholder="Buscar por nombre o código..."
                >

                <select id="filtroCategoria">
                    <option value="">Todas las categorías</option>
                    <option value="Gloss">Gloss</option>
                    <option value="Esmalte">Esmalte</option>
                    <option value="Thinner">Thinner</option>
                    <option value="Látex">Látex</option>
                    <option value="Barniz">Barniz</option>
                    <option value="Pintura acrílica">Pintura acrílica</option>
                    <option value="Selladores">Selladores</option>
                    <option value="Otros productos">Otros productos</option>
                </select>
            </div>

            <div class="inventory-table-container">
                <table class="inventory-table">
                    <thead>
                        <tr>
                            <th>Código</th>
                            <th>Producto</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="tablaProductos">
                        <tr>
                            <td colspan="6">Cargando productos...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

        <div id="modalProducto" class="modal-overlay" hidden>
            <div class="modal-producto">

                <div class="modal-header">
                    <div>
                        <h2 id="tituloModal">Nuevo producto</h2>
                        <p>Completa la información del producto.</p>
                    </div>

                    <button type="button" id="cerrarModal" class="btn-cerrar">
                        ×
                    </button>
                </div>

                <form id="formProducto">

                    <div class="form-grid">

                        <div class="form-group">
                            <label for="codigo">Código del producto</label>
                            <input id="codigo" name="codigo" required maxlength="50">
                        </div>

                        <div class="form-group">
                            <label for="nombre">Nombre del producto</label>
                            <input id="nombre" name="nombre" required maxlength="100">
                        </div>

                        <div class="form-group">
                            <label for="categoria">Categoría</label>
                            <select id="categoria" name="categoria" required>
                                <option value="">Seleccionar categoría</option>
                                <option value="Gloss">Gloss</option>
                                <option value="Esmalte">Esmalte</option>
                                <option value="Thinner">Thinner</option>
                                <option value="Látex">Látex</option>
                                <option value="Barniz">Barniz</option>
                                <option value="Pintura acrílica">Pintura acrílica</option>
                                <option value="Selladores">Selladores</option>
                                <option value="Otros productos">Otros productos</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="precioCompra">Precio de compra (S/)</label>
                            <input
                                id="precioCompra"
                                name="precioCompra"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="precioVenta">Precio de venta (S/)</label>
                            <input
                                id="precioVenta"
                                name="precioVenta"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="stock">Cantidad disponible</label>
                            <input
                                id="stock"
                                name="stock"
                                type="number"
                                min="0"
                                step="1"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="stockMinimo">Stock mínimo</label>
                            <input
                                id="stockMinimo"
                                name="stockMinimo"
                                type="number"
                                min="0"
                                step="1"
                                required
                            >
                        </div>

                    </div>

                    <!-- CÓDIGOS DE BARRAS ADICIONALES -->
                    <div class="barcode-section">
                        <h3>Códigos de barras y presentaciones</h3>

                        <p>
                            Puedes asociar varios códigos al mismo producto.
                            Indica cuántas unidades representa cada código.
                        </p>

                        <div class="barcode-form-row">
                            <input
                                type="text"
                                id="nuevoCodigoBarras"
                                placeholder="Código de barras"
                                maxlength="100"
                            >

                            <input
                                type="number"
                                id="cantidadCodigoBarras"
                                min="1"
                                step="1"
                                value="1"
                                placeholder="Cantidad"
                            >

                            <input
                                type="text"
                                id="descripcionCodigoBarras"
                                placeholder="Ej. Paquete de 4"
                                maxlength="50"
                            >

                            <button type="button" id="btnAgregarCodigoBarras">
                                + Agregar
                            </button>
                        </div>

                        <div id="listaCodigosBarras">
                        </div>
                    </div>

                    <div class="modal-actions">
                        <button type="button" id="cancelarProducto" class="btn-secondary">
                            Cancelar
                        </button>

                        <button type="submit" class="btn-primary">
                            Guardar producto
                        </button>
                    </div>

                </form>
            </div>
            
        </div>
       
        <!-- MODAL PARA AGREGAR STOCK -->
        <div id="modalAgregarStock" class="modal-overlay" hidden>
            <div class="modal-producto">

                <div class="modal-header">
                    <div>
                        <h2>Agregar stock</h2>
                        <p>Registra las unidades que han llegado a tu tienda.</p>
                    </div>

                    <button
                        type="button"
                        id="cerrarModalStock"
                        class="btn-cerrar"
                    >
                        ×
                    </button>
                </div>

                <form id="formAgregarStock">

                    <div class="form-group">
                        <label for="codigoEscanerStock">Código de barras</label>
                        <input
                            type="text"
                            id="codigoEscanerStock"
                            placeholder="Escanea o escribe el código"
                            autocomplete="off"
                            required
                        >
                    </div>

                    <div id="productoEncontradoStock" hidden></div>

                    <div class="camara-stock-section">

                        <button
                            type="button"
                            id="btnAbrirCamaraStock"
                            class="btn-secondary"
                        >
                            <i class="fa-solid fa-camera"></i>
                            Escanear con cámara
                        </button>

                        <div id="lectorCamaraStock" hidden></div>

                        <button
                            type="button"
                            id="btnCerrarCamaraStock"
                            class="btn-secondary"
                            hidden
                        >
                            Cerrar cámara
                        </button>

                    </div>


                    <div class="form-group">
                        <label for="cantidadEntradaStock">
                            Cantidad recibida
                        </label>
                        <input
                            type="number"
                            id="cantidadEntradaStock"
                            min="1"
                            step="1"
                            value="1"
                            required
                        >
                    </div>

                    <div class="modal-actions">
                        <button
                            type="button"
                            id="cancelarModalStock"
                            class="btn-secondary"
                        >
                            Cancelar
                        </button>

                        <button type="submit" class="btn-primary">
                            Registrar entrada
                        </button>
                    </div>

                </form>
            </div>
        </div>
 
    `;
}

// CÓDIGO DEL FUNCIONAMIENTO DEL INVENTARIO
export async function iniciarInventario() {
    const modal = document.getElementById("modalProducto");
    // MODAL PARA AGREGAR STOCK
        const modalStock = document.getElementById("modalAgregarStock");
        const formularioStock = document.getElementById("formAgregarStock");
        const inputCodigoStock = document.getElementById("codigoEscanerStock");
        // ELEMENTOS DEL ESCÁNER CON CÁMARA
        const btnAbrirCamaraStock = document.getElementById("btnAbrirCamaraStock");
        const btnCerrarCamaraStock = document.getElementById("btnCerrarCamaraStock");
        const lectorCamaraStock = document.getElementById("lectorCamaraStock");

        let escanerCamaraStock = null;
        let productoEntradaSeleccionado = null;
        let presentacionEntradaSeleccionada = null;

        // BUSCAR PRODUCTO POR CÓDIGO DE BARRAS
        async function buscarProductoParaEntrada() {
        const codigo = inputCodigoStock.value.trim();

        productoEntradaSeleccionado = null;
        presentacionEntradaSeleccionada = null;

        const contenedor = document.getElementById("productoEncontradoStock");
        contenedor.hidden = true;
        contenedor.innerHTML = "";

        if (!codigo) return;

const productosRegistrados = await obtenerProductos();

            productoEntradaSeleccionado = null;
            presentacionEntradaSeleccionada = null;

            const productoEncontrado = productosRegistrados.find(producto =>
                (producto.codigosBarras || []).some(item =>
                    item.codigo.trim().toLowerCase() === codigo.toLowerCase()
                )
            );


            if (!productoEncontrado) {
                contenedor.hidden = false;
                contenedor.innerHTML = `
                    <p style="color: #dc2626;">
                        No se encontró ningún producto con ese código de barras.
                    </p>
                `;
                return;
            }

            const presentacion = productoEncontrado.codigosBarras.find(item =>
                item.codigo.trim().toLowerCase() === codigo.toLowerCase()
            );

            productoEntradaSeleccionado = productoEncontrado;
            presentacionEntradaSeleccionada = presentacion;

            contenedor.hidden = false;
            contenedor.innerHTML = `
                <div class="producto-encontrado-stock">
                    <strong>${productoEncontrado.nombre}</strong>
                    <p>Código: ${codigo}</p>
                    <p>Presentación: ${presentacion.descripcion || "Unidad"}</p>
                    <p>Cada presentación equivale a ${Number(presentacion.cantidad) || 1} unidad(es).</p>
                    <p style="color: #64748b; font-size: 13px;">
                    Ingresa cuántas presentaciones recibiste.
                    </p>
                </div>
            `;
        }

            // ABRIR CÁMARA DEL CELULAR
            let camaraActiva = false;

            async function abrirCamaraStock() {
                try {
                    if (!escanerCamaraStock) {
                        escanerCamaraStock = new Html5Qrcode("lectorCamaraStock");
                    }

                    lectorCamaraStock.hidden = false;
                    btnAbrirCamaraStock.hidden = true;
                    btnCerrarCamaraStock.hidden = false;

                    await escanerCamaraStock.start(
                        { facingMode: "environment" },
                        {
                            fps: 10,
                            qrbox: { width: 250, height: 150 }
                        },
                        async (codigoLeido) => {
                            inputCodigoStock.value = codigoLeido;

                            await cerrarCamaraStock();
                            await buscarProductoParaEntrada();
                        },
                        () => {
                            // Se ejecuta mientras la cámara busca un código.
                        }
                    );

                    camaraActiva = true;

                } catch (error) {
                    console.error("Error al abrir la cámara:", error);

                    lectorCamaraStock.hidden = true;
                    btnAbrirCamaraStock.hidden = false;
                    btnCerrarCamaraStock.hidden = true;

                    alert("No se pudo abrir la cámara. Comprueba los permisos del navegador.");
                }
            }

            // CERRAR CÁMARA
            async function cerrarCamaraStock() {
                try {
                    if (escanerCamaraStock && camaraActiva) {
                        await escanerCamaraStock.stop();
                        camaraActiva = false;
                    }

                    if (escanerCamaraStock) {
                        await escanerCamaraStock.clear();
                        escanerCamaraStock = null;
                    }

                } catch (error) {
                    console.error("Error al cerrar la cámara:", error);

                } finally {
                    lectorCamaraStock.hidden = true;
                    btnAbrirCamaraStock.hidden = false;
                    btnCerrarCamaraStock.hidden = true;
                }
            }

            // EVENTOS DE LOS BOTONES
            btnAbrirCamaraStock.addEventListener("click", abrirCamaraStock);

            btnCerrarCamaraStock.addEventListener("click", cerrarCamaraStock);

        // DETECTAR CUANDO EL ESCÁNER TERMINE DE LEER
        inputCodigoStock.addEventListener("keydown", async (evento) => {
            if (evento.key === "Enter") {
                evento.preventDefault();
                await buscarProductoParaEntrada();
            }
        });
        // REGISTRAR ENTRADA DE STOCK
formularioStock.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    if (!productoEntradaSeleccionado || !presentacionEntradaSeleccionada) {
        alert("Primero debes escanear un código de barras válido.");
        inputCodigoStock.focus();
        return;
    }

    const cantidadPresentaciones = Number(
        document.getElementById("cantidadEntradaStock").value
    );

    if (!Number.isInteger(cantidadPresentaciones) || cantidadPresentaciones <= 0) {
        alert("Ingresa una cantidad válida.");
        return;
    }

    const unidadesPorPresentacion =
        Number(presentacionEntradaSeleccionada.cantidad) || 1;

    const cantidadTotal = cantidadPresentaciones * unidadesPorPresentacion;

    try {
        await registrarEntrada(
            productoEntradaSeleccionado.id,
            cantidadTotal,
            inputCodigoStock.value.trim()
        );

        alert(`Entrada registrada correctamente. Se agregaron ${cantidadTotal} unidades.`);

        cerrarModalStock();
        await actualizarInventario();

        productoEntradaSeleccionado = null;
        presentacionEntradaSeleccionada = null;

    } catch (error) {
        console.error("Error al registrar la entrada:", error);
        alert(error.message || "No se pudo registrar la entrada.");
    }
});
        // ABRIR MODAL DE STOCK
        document.getElementById("btnAgregarStock").addEventListener("click", async () => {
            await cerrarModalStock();

            modalStock.hidden = false;

            setTimeout(() => {
                inputCodigoStock.focus();
            }, 100);
        });

        // CERRAR MODAL DE STOCK

        async function cerrarModalStock() {
            await cerrarCamaraStock();

            modalStock.hidden = true;
            formularioStock.reset();

            document.getElementById("productoEncontradoStock").hidden = true;

            productoEntradaSeleccionado = null;
            presentacionEntradaSeleccionada = null;
        }


        document.getElementById("cerrarModalStock")
            .addEventListener("click", cerrarModalStock);

        document.getElementById("cancelarModalStock")
            .addEventListener("click", cerrarModalStock);
    const formulario = document.getElementById("formProducto");
    const tabla = document.getElementById("tablaProductos");

    let productos = [];
    let productoEditando = null;
    // Códigos de barras del producto actual
    let codigosBarrasActuales = [];

    // MOSTRAR CÓDIGOS DE BARRAS
    function actualizarListaCodigosBarras() {
        const lista = document.getElementById("listaCodigosBarras");

        if (codigosBarrasActuales.length === 0) {
            lista.innerHTML = "<p>No hay códigos adicionales registrados.</p>";
            return;
        }

        lista.innerHTML = codigosBarrasActuales.map((item, indice) => `
            <div class="barcode-item">
                <div>
                    <strong>${escaparHTML(item.codigo)}</strong>
                    <span>${escaparHTML(item.descripcion)}</span>
                    <small>Representa ${item.cantidad} unidad(es)</small>
                </div>

                <button
                    type="button"
                    class="btn-eliminar-codigo"
                    data-eliminar-codigo="${indice}"
                >
                    Eliminar
                </button>
            </div>
        `).join("");
    }

    // ELIMINAR UN CÓDIGO DE BARRAS
    document.getElementById("listaCodigosBarras")
        .addEventListener("click", evento => {

            const boton = evento.target.closest("[data-eliminar-codigo]");

            if (!boton) return;

            const indice = Number(boton.dataset.eliminarCodigo);

            if (!Number.isInteger(indice) || indice < 0) return;

            codigosBarrasActuales.splice(indice, 1);

            actualizarListaCodigosBarras();
        });


    // AGREGAR UN CÓDIGO DE BARRAS
    document.getElementById("btnAgregarCodigoBarras")
        .addEventListener("click", () => {

            const codigo = document
                .getElementById("nuevoCodigoBarras")
                .value.trim();

            const cantidad = Number(
                document.getElementById("cantidadCodigoBarras").value
            );

            const descripcion = document
                .getElementById("descripcionCodigoBarras")
                .value.trim();

            if (!codigo) {
                alert("Ingresa un código de barras.");
                return;
            }

            if (!Number.isInteger(cantidad) || cantidad <= 0) {
                alert("La cantidad debe ser un número entero mayor que cero.");
                return;
            }

            const codigoPrincipal = document
            .getElementById("productoCodigo")?.value.trim();

        // Comprobar si ya existe en los códigos adicionales
        const codigoExistente = codigosBarrasActuales.some(item =>
            item.codigo.toLowerCase() === codigo.toLowerCase()
        );

        // Comprobar si es igual al código principal
        const codigoEsPrincipal =
            codigo.toLowerCase() ===
            document.getElementById("codigo")?.value.trim().toLowerCase();

        if (codigoExistente || codigoEsPrincipal) {
            alert("Este código de barras ya está agregado al producto.");
            return;
        }

            if (codigoExistente) {
                alert("Este código de barras ya está agregado.");
                return;
            }

            codigosBarrasActuales.push({
                codigo,
                cantidad,
                descripcion: descripcion || `${cantidad} unidad(es)`
            });

            document.getElementById("nuevoCodigoBarras").value = "";
            document.getElementById("cantidadCodigoBarras").value = "1";
            document.getElementById("descripcionCodigoBarras").value = "";

            actualizarListaCodigosBarras();
        });



    async function actualizarInventario() {
        productos = await obtenerProductos();

        const busqueda = document
            .getElementById("buscarProducto")
            .value.toLowerCase()
            .trim();

        const categoria = document.getElementById("filtroCategoria").value;

        const filtrados = productos.filter(producto => {
            const coincideBusqueda =
                producto.nombre.toLowerCase().includes(busqueda) ||
                producto.codigo.toLowerCase().includes(busqueda);

            const coincideCategoria =
                !categoria || producto.categoria === categoria;

            return coincideBusqueda && coincideCategoria;
        });

        document.getElementById("totalProductos").textContent = productos.length;

        document.getElementById("productosConStock").textContent =
            productos.filter(producto => producto.stock > 0).length;

        document.getElementById("productosStockBajo").textContent =
            productos.filter(producto => producto.stock <= producto.stockMinimo).length;

        if (filtrados.length === 0) {
            tabla.innerHTML = `
                <tr>
                    <td colspan="6">No se encontraron productos.</td>
                </tr>
            `;
            return;
        }

        tabla.innerHTML = filtrados.map(producto => `
            <tr>
                <td>${escaparHTML(producto.codigo)}</td>
                <td>${escaparHTML(producto.nombre)}</td>
                <td>${escaparHTML(producto.categoria)}</td>
                <td>S/ ${Number(producto.precioVenta).toFixed(2)}</td>
                <td>
                     <span class="stock-indicator ${
                          producto.stock <= producto.stockMinimo
                              ? "stock-bajo"
                              : "stock-normal"
                    }">
                         ${producto.stock <= producto.stockMinimo ? "⚠ " : ""}
                         ${producto.stock}
                     </span>
                </td>
                <td>
                    <button type="button" class="btn-editar" data-editar="${producto.id}">
                        Editar
                    </button>

                    <button type="button" class="btn-eliminar" data-eliminar="${producto.id}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `).join("");
    }

    function escaparHTML(valor) {
        return String(valor).replace(/[&<>"']/g, caracter => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[caracter]);
    }

    function abrirModal(producto = null) {
        productoEditando = producto;

        formulario.reset();
        // Preparar los códigos de barras del producto
        if (producto) {
            codigosBarrasActuales = producto.codigosBarras || [];
        } else {
            codigosBarrasActuales = [];
        }
        actualizarListaCodigosBarras();

        document.getElementById("tituloModal").textContent =
            producto ? "Editar producto" : "Nuevo producto";

        if (producto) {
    formulario.codigo.value = producto.codigo;
    formulario.nombre.value = producto.nombre;
    formulario.categoria.value = producto.categoria;
    formulario.precioCompra.value = producto.precioCompra;
    formulario.precioVenta.value = producto.precioVenta;
    formulario.stock.value = producto.stock;
    formulario.stockMinimo.value = producto.stockMinimo;


}

        modal.hidden = false;
    }

    function cerrarModal() {
        modal.hidden = true;
        productoEditando = null;
        formulario.reset();
    }

    document.getElementById("btnNuevoProducto").addEventListener("click", () => {
        abrirModal();
    });

    document.getElementById("cerrarModal").addEventListener("click", cerrarModal);
    document.getElementById("cancelarProducto").addEventListener("click", cerrarModal);

    document.getElementById("buscarProducto").addEventListener("input", actualizarInventario);
    document.getElementById("filtroCategoria").addEventListener("change", actualizarInventario);

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const codigo = formulario.codigo.value.trim();
        const nombre = formulario.nombre.value.trim();

        const codigoDuplicado = productos.some(producto =>
            producto.codigo.toLowerCase() === codigo.toLowerCase() &&
            producto.id !== productoEditando?.id
        );

        if (codigoDuplicado) {
            alert("Ya existe un producto con ese código.");
            return;
        }
        // Verificar que los códigos de barras no estén registrados en otro producto
// Verificar que ningún código de barras esté registrado en otro producto
        const codigosDelProducto = [
            codigo,
            ...codigosBarrasActuales.map(item => item.codigo)
        ];

        const codigoBarrasDuplicado = productos.some(producto => {
            if (producto.id === productoEditando?.id) return false;
            if (producto.eliminado) return false;

            const codigosRegistrados = [
                producto.codigo,
                ...(producto.codigosBarras || []).map(item => item.codigo)
            ];

            return codigosDelProducto.some(codigoNuevo =>
                codigosRegistrados.some(codigoExistente =>
                    codigoNuevo.trim().toLowerCase() ===
                    codigoExistente.trim().toLowerCase()
                )
            );
        });

        if (codigoBarrasDuplicado) {
            alert("Uno de los códigos de barras ya está registrado en otro producto.");
            return;
        }

        const producto = {
            id: productoEditando?.id || crypto.randomUUID(),
            codigo,
            codigosBarras: [...codigosBarrasActuales],
            nombre,
            categoria: formulario.categoria.value,
            precioCompra: Number(formulario.precioCompra.value),
            precioVenta: Number(formulario.precioVenta.value),
            stock: Number(formulario.stock.value),
            stockMinimo: Number(formulario.stockMinimo.value),
            creadoEn: productoEditando?.creadoEn || new Date().toISOString(),
            actualizadoEn: new Date().toISOString(),
            eliminado: false,
            estadoSincronizacion: "pendiente"
        };

        try {
            await guardarProducto(producto);
            cerrarModal();
            await actualizarInventario();
            alert("Producto guardado correctamente.");
        } catch (error) {
            console.error(error);
            alert("No se pudo guardar el producto. Revisa si el código ya existe.");
        }
    });

    tabla.addEventListener("click", async evento => {
        const botonEditar = evento.target.closest("[data-editar]");
        const botonEliminar = evento.target.closest("[data-eliminar]");

        if (botonEditar) {
            const producto = productos.find(item =>
                item.id === botonEditar.dataset.editar
            );

            if (producto) abrirModal(producto);
        }

        if (botonEliminar) {
            const id = botonEliminar.dataset.eliminar;

            if (!confirm("¿Deseas eliminar este producto del inventario?")) {
                return;
            }

            try {
                await eliminarProducto(id);
                await actualizarInventario();
            } catch (error) {
                console.error(error);
                alert("No se pudo eliminar el producto.");
            }
        }
    });
    // CONECTAR ACCESOS RÁPIDOS DEL DASHBOARD
    controladorAccesosRapidos?.abort();
    controladorAccesosRapidos = new AbortController();

    // ABRIR FORMULARIO DE NUEVO PRODUCTO
    document.addEventListener(
        "paintstock:inventario-abrir-nuevo-producto",
        () => {
            abrirModal();
        },
        { signal: controladorAccesosRapidos.signal }
    );

    // ABRIR FORMULARIO PARA AGREGAR STOCK
    document.addEventListener(
        "paintstock:inventario-agregar-stock",
        async () => {
            await cerrarModalStock();

            modalStock.hidden = false;

            setTimeout(() => {
                inputCodigoStock.focus();
            }, 100);
        },
        { signal: controladorAccesosRapidos.signal }
    );
    try {
        await actualizarInventario();
    } catch (error) {
        console.error(error);
        tabla.innerHTML = `
            <tr>
                <td colspan="6">Error al cargar los productos.</td>
            </tr>
        `;
    }
}
