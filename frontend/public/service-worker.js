const CACHE_NAME = "paintstock-v1";

const ARCHIVOS_INICIALES = [
    "/",
    "/manifest.json",
    "/icon-192.png",
    "/icon-512.png"
];

// INSTALAR SERVICE WORKER
self.addEventListener("install", evento => {
    evento.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(ARCHIVOS_INICIALES);
        })
    );

    self.skipWaiting();
});

// ACTIVAR SERVICE WORKER
self.addEventListener("activate", evento => {
    evento.waitUntil(
        caches.keys().then(nombres => {
            return Promise.all(
                nombres
                    .filter(nombre => nombre !== CACHE_NAME)
                    .map(nombre => caches.delete(nombre))
            );
        })
    );

    self.clients.claim();
});

// INTERCEPTAR SOLICITUDES
self.addEventListener("fetch", evento => {
    const solicitud = evento.request;

    // Solo procesar solicitudes GET
    if (solicitud.method !== "GET") return;

    const url = new URL(solicitud.url);

    // No guardar recursos de otros dominios
    if (url.origin !== self.location.origin) return;

    // Navegación: intentar Internet y utilizar caché si no hay conexión
    if (solicitud.mode === "navigate") {
        evento.respondWith(
            fetch(solicitud)
                .then(respuesta => {
                    const copia = respuesta.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put("/", copia);
                    });

                    return respuesta;
                })
                .catch(async () => {
                    return await caches.match("/") ||
                        Response.error();
                })
        );

        return;
    }

    // Recursos: utilizar caché y actualizarla desde Internet
    evento.respondWith(
        caches.match(solicitud).then(async respuestaGuardada => {
            const solicitudRed = fetch(solicitud)
                .then(respuesta => {
                    if (respuesta.ok) {
                        const copia = respuesta.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(solicitud, copia);
                        });
                    }

                    return respuesta;
                });

            return respuestaGuardada || solicitudRed;
        })
    );
});