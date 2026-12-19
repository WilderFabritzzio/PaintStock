
const DB_NAME = "PaintStockDB";
const DB_VERSION = 4;
const STORE_PRODUCTOS = "productos";
const STORE_CLIENTES = "clientes";
const STORE_FACTURAS = "facturas";
const STORE_MOVIMIENTOS = "movimientos";
// ABRIR O CREAR LA BASE DE DATOS

export function abrirDB() {
    return new Promise((resolve, reject) => {
        const solicitud = indexedDB.open(DB_NAME, DB_VERSION);

        solicitud.onupgradeneeded = evento => {
            const baseDatos = evento.target.result;

            // Crear almacén de productos
            if (!baseDatos.objectStoreNames.contains(STORE_PRODUCTOS)) {
                const almacen = baseDatos.createObjectStore(STORE_PRODUCTOS, {
                    keyPath: "id"
                });

                almacen.createIndex("codigo", "codigo", {
                    unique: true
                });

                almacen.createIndex("nombre", "nombre", {
                    unique: false
                });

                almacen.createIndex("categoria", "categoria", {
                    unique: false
                });
            }

            // Crear almacén de clientes
            if (!baseDatos.objectStoreNames.contains(STORE_CLIENTES)) {
                const almacenClientes = baseDatos.createObjectStore(STORE_CLIENTES, {
                    keyPath: "id"
                });

                almacenClientes.createIndex("nombre", "nombre", {
                    unique: false
                });

                almacenClientes.createIndex("ruc", "ruc", {
                    unique: false
                });
            }
            // CREAR ALMACÉN DE FACTURAS
            if (!baseDatos.objectStoreNames.contains(STORE_FACTURAS)) {
                const almacenFacturas = baseDatos.createObjectStore(STORE_FACTURAS, {
                    keyPath: "id"
                 });

                 almacenFacturas.createIndex("proveedor", "proveedor", {
                    unique: false
                });

                almacenFacturas.createIndex("fechaVencimiento", "fechaVencimiento", {
                    unique: false
                });

                almacenFacturas.createIndex("estado", "estado", {
                    unique: false
                });
            }
            // CREAR ALMACÉN DE MOVIMIENTOS
            if (!baseDatos.objectStoreNames.contains(STORE_MOVIMIENTOS)) {
                const almacenMovimientos = baseDatos.createObjectStore(STORE_MOVIMIENTOS, {
                    keyPath: "id"
                });

                almacenMovimientos.createIndex("productoId", "productoId", {
                    unique: false
                });

                almacenMovimientos.createIndex("tipo", "tipo", {
                    unique: false
                });

                almacenMovimientos.createIndex("fecha", "fecha", {
                    unique: false
                });
            }
        };

        solicitud.onsuccess = () => resolve(solicitud.result);
        solicitud.onerror = () => reject(solicitud.error);
    });
}


// OBTENER TODOS LOS PRODUCTOS
export async function obtenerProductos() {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_PRODUCTOS, "readonly");
        const almacen = transaccion.objectStore(STORE_PRODUCTOS);
        const solicitud = almacen.getAll();

        solicitud.onsuccess = () => {
            resolve(
                solicitud.result.filter(producto => !producto.eliminado)
            );
        };

        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => db.close();
        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// GUARDAR O ACTUALIZAR UN PRODUCTO
export async function guardarProducto(producto) {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_PRODUCTOS, "readwrite");
        const almacen = transaccion.objectStore(STORE_PRODUCTOS);

        const solicitud = almacen.put(producto);

        solicitud.onsuccess = () => resolve(solicitud.result);
        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => db.close();
        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// ELIMINAR UN PRODUCTO
// Se conserva el registro para facilitar la sincronización futura.
export async function eliminarProducto(id) {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_PRODUCTOS, "readwrite");
        const almacen = transaccion.objectStore(STORE_PRODUCTOS);
        const solicitud = almacen.get(id);

        solicitud.onsuccess = () => {
            const producto = solicitud.result;

            if (!producto) {
                resolve(false);
                return;
            }

            producto.eliminado = true;
            producto.actualizadoEn = new Date().toISOString();
            producto.estadoSincronizacion = "pendiente";

            almacen.put(producto);
        };

        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => {
            db.close();
            resolve(true);
        };

        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// =====================================
// MÓDULO DE CLIENTES
// =====================================

// OBTENER TODOS LOS CLIENTES
export async function obtenerClientes() {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_CLIENTES, "readonly");
        const almacen = transaccion.objectStore(STORE_CLIENTES);
        const solicitud = almacen.getAll();

        solicitud.onsuccess = () => {
            resolve(
                solicitud.result.filter(cliente => !cliente.eliminado)
            );
        };

        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => db.close();
        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// GUARDAR O ACTUALIZAR UN CLIENTE
export async function guardarCliente(cliente) {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_CLIENTES, "readwrite");
        const almacen = transaccion.objectStore(STORE_CLIENTES);
        const solicitud = almacen.put(cliente);

        solicitud.onsuccess = () => resolve(solicitud.result);
        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => db.close();
        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}

// ELIMINAR UN CLIENTE
export async function eliminarCliente(id) {
    const db = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = db.transaction(STORE_CLIENTES, "readwrite");
        const almacen = transaccion.objectStore(STORE_CLIENTES);
        const solicitud = almacen.get(id);

        solicitud.onsuccess = () => {
            const cliente = solicitud.result;

            if (cliente) {
                cliente.eliminado = true;
                cliente.actualizadoEn = new Date().toISOString();
                cliente.estadoSincronizacion = "pendiente";

                almacen.put(cliente);
            }
        };

        solicitud.onerror = () => reject(solicitud.error);

        transaccion.oncomplete = () => {
            db.close();
            resolve(true);
        };

        transaccion.onerror = () => {
            db.close();
            reject(transaccion.error);
        };
    });
}
// ==========================================
// FUNCIONES DE FACTURAS
// ==========================================

// OBTENER TODAS LAS FACTURAS
export async function obtenerFacturas() {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            STORE_FACTURAS,
            "readonly"
        );

        const almacen = transaccion.objectStore(STORE_FACTURAS);
        const solicitud = almacen.getAll();

        solicitud.onsuccess = () => {
            const facturas = solicitud.result.filter(
                factura => !factura.eliminado
            );

            resolve(facturas);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
        };
    });
}


// GUARDAR UNA FACTURA
export async function guardarFactura(factura) {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            STORE_FACTURAS,
            "readwrite"
        );

        const almacen = transaccion.objectStore(STORE_FACTURAS);

        const ahora = new Date().toISOString();

        const facturaGuardar = {
            ...factura,
            actualizadoEn: ahora,
            estadoSincronizacion: "pendiente"
        };

        if (!factura.id) {
            facturaGuardar.id = crypto.randomUUID();
            facturaGuardar.creadoEn = ahora;
            facturaGuardar.eliminado = false;
        }

        const solicitud = almacen.put(facturaGuardar);

        solicitud.onsuccess = () => {
            resolve(facturaGuardar);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
        };

        transaccion.onerror = () => {
            reject(transaccion.error);
        };
    });
}


// ELIMINAR UNA FACTURA (ELIMINACIÓN LÓGICA)
export async function eliminarFactura(id) {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            STORE_FACTURAS,
            "readwrite"
        );

        const almacen = transaccion.objectStore(STORE_FACTURAS);
        const solicitud = almacen.get(id);

        solicitud.onsuccess = () => {
            const factura = solicitud.result;

            if (!factura) {
                reject(new Error("Factura no encontrada"));
                return;
            }

            factura.eliminado = true;
            factura.actualizadoEn = new Date().toISOString();
            factura.estadoSincronizacion = "pendiente";

            almacen.put(factura);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
            resolve(true);
        };

        transaccion.onerror = () => {
            reject(transaccion.error);
        };
    });
}
// ==========================================
// FUNCIONES DE MOVIMIENTOS
// ==========================================

// OBTENER TODOS LOS MOVIMIENTOS
export async function obtenerMovimientos() {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            STORE_MOVIMIENTOS,
            "readonly"
        );

        const almacen = transaccion.objectStore(STORE_MOVIMIENTOS);
        const solicitud = almacen.getAll();

        solicitud.onsuccess = () => {
            const movimientos = solicitud.result.sort(
                (a, b) => new Date(b.fecha) - new Date(a.fecha)
            );

            resolve(movimientos);
        };

        solicitud.onerror = () => {
            reject(solicitud.error);
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
        };

        transaccion.onerror = () => {
            baseDatos.close();
            reject(transaccion.error);
        };
    });
}

// GUARDAR UN MOVIMIENTO
export async function guardarMovimiento(movimiento) {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            STORE_MOVIMIENTOS,
            "readwrite"
        );

        const almacen = transaccion.objectStore(STORE_MOVIMIENTOS);

        const ahora = new Date().toISOString();

        const movimientoGuardar = {
            ...movimiento,
            id: movimiento.id || crypto.randomUUID(),
            fecha: movimiento.fecha || ahora,
            creadoEn: ahora,
            estadoSincronizacion: "pendiente"
        };

        almacen.add(movimientoGuardar);

        transaccion.oncomplete = () => {
            baseDatos.close();
            resolve(movimientoGuardar);
        };

        transaccion.onerror = () => {
            baseDatos.close();
            reject(transaccion.error);
        };
    });
}
// ==========================================
// REGISTRAR UNA VENTA Y DESCONTAR STOCK
// ==========================================

export async function registrarVenta(productoId, cantidad, codigoEscaneado = "") {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            [STORE_PRODUCTOS, STORE_MOVIMIENTOS],
            "readwrite"
        );

        const almacenProductos = transaccion.objectStore(STORE_PRODUCTOS);
        const almacenMovimientos = transaccion.objectStore(STORE_MOVIMIENTOS);

        let errorOperacion = null;
        let movimientoGuardado = null;

        const cantidadVenta = Number(cantidad);

        if (!Number.isInteger(cantidadVenta) || cantidadVenta <= 0) {
            baseDatos.close();
            reject(new Error("La cantidad debe ser un número entero positivo."));
            return;
        }

        const solicitud = almacenProductos.get(productoId);

        solicitud.onsuccess = () => {
            const producto = solicitud.result;

            if (!producto || producto.eliminado) {
                errorOperacion = new Error("Producto no encontrado.");
                transaccion.abort();
                return;
            }

            const stockAnterior = Number(producto.stock);

            if (stockAnterior < cantidadVenta) {
                errorOperacion = new Error("Stock insuficiente.");
                transaccion.abort();
                return;
            }

            const stockNuevo = stockAnterior - cantidadVenta;
            const ahora = new Date().toISOString();

            producto.stock = stockNuevo;
            producto.actualizadoEn = ahora;
            producto.estadoSincronizacion = "pendiente";

            almacenProductos.put(producto);

            movimientoGuardado = {
                id: crypto.randomUUID(),
                productoId: producto.id,
                productoCodigo: producto.codigo,
                codigoEscaneado: codigoEscaneado || producto.codigo,
                productoNombre: producto.nombre,
                tipo: "Venta",
                cantidad: cantidadVenta,
                stockAnterior,
                stockNuevo,
                fecha: ahora,
                creadoEn: ahora,
                estadoSincronizacion: "pendiente"
            };

            almacenMovimientos.add(movimientoGuardado);
        };

        solicitud.onerror = () => {
            errorOperacion = solicitud.error;
            transaccion.abort();
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
            resolve(movimientoGuardado);
        };

        transaccion.onabort = () => {
            baseDatos.close();
            reject(errorOperacion || transaccion.error);
        };

        transaccion.onerror = () => {
            // El evento onabort gestionará el error.
        };
    });
}

// ==========================================
// REGISTRAR UNA ENTRADA Y AUMENTAR STOCK
// ==========================================

export async function registrarEntrada(
    productoId,
    cantidad,
    codigoEscaneado = ""
) {
    const baseDatos = await abrirDB();

    return new Promise((resolve, reject) => {
        const transaccion = baseDatos.transaction(
            [STORE_PRODUCTOS, STORE_MOVIMIENTOS],
            "readwrite"
        );

        const almacenProductos = transaccion.objectStore(STORE_PRODUCTOS);
        const almacenMovimientos = transaccion.objectStore(STORE_MOVIMIENTOS);

        let errorOperacion = null;
        let movimientoGuardado = null;

        const cantidadEntrada = Number(cantidad);

        if (!Number.isInteger(cantidadEntrada) || cantidadEntrada <= 0) {
            baseDatos.close();
            reject(new Error("La cantidad debe ser un número entero positivo."));
            return;
        }

        const solicitud = almacenProductos.get(productoId);

        solicitud.onsuccess = () => {
            const producto = solicitud.result;

            if (!producto || producto.eliminado) {
                errorOperacion = new Error("Producto no encontrado.");
                transaccion.abort();
                return;
            }

            const stockAnterior = Number(producto.stock) || 0;
            const stockNuevo = stockAnterior + cantidadEntrada;
            const ahora = new Date().toISOString();

            producto.stock = stockNuevo;
            producto.actualizadoEn = ahora;
            producto.estadoSincronizacion = "pendiente";

            almacenProductos.put(producto);

            movimientoGuardado = {
                id: crypto.randomUUID(),
                productoId: producto.id,
                productoCodigo: producto.codigo,
                codigoEscaneado: codigoEscaneado || producto.codigo,
                productoNombre: producto.nombre,
                tipo: "Entrada",
                cantidad: cantidadEntrada,
                stockAnterior,
                stockNuevo,
                fecha: ahora,
                creadoEn: ahora,
                estadoSincronizacion: "pendiente"
            };

            almacenMovimientos.add(movimientoGuardado);
        };

        solicitud.onerror = () => {
            errorOperacion = solicitud.error;
            transaccion.abort();
        };

        transaccion.oncomplete = () => {
            baseDatos.close();
            resolve(movimientoGuardado);
        };

        transaccion.onabort = () => {
            baseDatos.close();
            reject(errorOperacion || transaccion.error);
        };

        transaccion.onerror = () => {
            // El evento onabort gestionará el error.
        };
    });
}
