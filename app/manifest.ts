import type { MetadataRoute } from "next";

// theme_color / background_color: el manifest solo admite colores literales (no variables CSS),
// por eso son la única excepción a "sin colores fijos". Coinciden con el ícono.
export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: "Vending · Portal de retailers",
        short_name: "Mi negocio",
        description: "Tus máquinas, tus ventas y tu catálogo, siempre a mano.",
        lang: "es-AR",
        start_url: "/",
        scope: "/",
        display: "standalone",
        categories: ["business", "productivity"],
        theme_color: "#7d72f9",
        background_color: "#ffffff",
        icons: [
            { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/pwa-icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
    };
}
