import type { NextConfig } from "next";

// No se puede embeber en un iframe (clickjacking), solo HTTPS y sin adivinar tipos
const SECURITY_HEADERS = [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Strict-Transport-Security", value: "max-age=31536000" },
];

const nextConfig: NextConfig = {
    poweredByHeader: false,
    headers: async () => [{ source: "/:path*", headers: SECURITY_HEADERS }],
    experimental: {
        // Las fotos de productos (máx. 2 MB) viajan por server action
        serverActions: { bodySizeLimit: "3mb" },
    },
    // Probar desde otro equipo por IP de red local en desarrollo
    allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
};

export default nextConfig;
