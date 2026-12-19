// Next 16: la convención `middleware` pasó a llamarse `proxy`.
// `auth` (NextAuth) decide el acceso con el callback `authorized` de auth.ts.
import { auth } from "@/auth";

export default auth;

export const config = {
    // manifest e íconos tienen que ser públicos: el navegador los pide sin sesión para ofrecer instalar
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|manifest.webmanifest|pwa-icon|sw.js|badge.png|maplibre|zxing).*)",
    ],
};
