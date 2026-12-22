// Service worker del portal: recibe las notificaciones push y las muestra.
// No guarda nada en caché: la app sigue siendo siempre la versión publicada.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = { body: event.data ? event.data.text() : "" };
    }

    event.waitUntil(
        self.registration.showNotification(data.title || "Vending", {
            body: data.body || "",
            icon: "/pwa-icon/192",
            // Ícono de la barra de estado (Android): sin esto se ve una campana genérica
            badge: "/badge.png?v=2",
            // Misma etiqueta = reemplaza a la anterior (no se acumulan avisos repetidos)
            tag: data.tag,
            // Solo rutas del propio portal
            data: { url: typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/" },
        }),
    );
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const target = new URL(event.notification.data?.url || "/", self.location.origin).href;

    event.waitUntil(
        self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
            // Si el portal ya está abierto, se lo lleva a la pantalla del aviso
            for (const win of windows) {
                if ("focus" in win) {
                    if ("navigate" in win) win.navigate(target);
                    return win.focus();
                }
            }
            return self.clients.openWindow(target);
        }),
    );
});
