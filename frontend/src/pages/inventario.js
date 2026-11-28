
import {
    obtenerProductos,
    guardarProducto,
    eliminarProducto
} from "../database/db.js";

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
    `;
}

// CÓDIGO DEL FUNCIONAMIENTO DEL INVENTARIO
export async function iniciarInventario() {
    const modal = document.getElementById("modalProducto");
    const formulario = document.getElementById("formProducto");
    const tabla = document.getElementById("tablaProductos");

    let productos = [];
    let productoEditando = null;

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

        const producto = {
            id: productoEditando?.id || crypto.randomUUID(),
            codigo,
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
