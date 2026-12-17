import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    experimental: {
        // Las fotos de productos (máx. 2 MB) viajan por server action
        serverActions: { bodySizeLimit: "3mb" },
    },
    // Probar desde otro equipo por IP de red local en desarrollo
    allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;
