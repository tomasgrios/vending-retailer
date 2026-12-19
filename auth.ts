import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { AUTH_COOKIES } from "@/lib/session-cookie";
import type { PortalLogin } from "@/types/next-auth";

const SESSION_DAYS = 7; // igual que la vigencia del token que emite el backend

/**
 * Le pide al backend el token del retailer dueño de ese email. El backend es quien
 * decide: el email tiene que estar asignado a un retailer activo.
 */
async function loginRetailer(email: string) {
    const res = await fetch(`${process.env.API_URL}/portal/auth/sync`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-portal-key": process.env.PORTAL_API_KEY!,
        },
        body: JSON.stringify({ email }),
        cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as {
        data?: PortalLogin;
        code?: string;
    };
    return { ok: res.ok, status: res.status, code: body.code, data: body.data };
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [Google],
    session: { strategy: "jwt", maxAge: SESSION_DAYS * 24 * 60 * 60 },
    pages: { signIn: "/login", error: "/login" },
    // Cookies con nombre propio: no chocan con las del dashboard operativo en localhost
    cookies: AUTH_COOKIES,

    callbacks: {
        async signIn({ user, profile }) {
            const email = user.email ?? profile?.email;
            // Solo cuentas de Google con el email verificado
            if (!email || profile?.email_verified === false) {
                return "/login?error=AccessDenied";
            }

            try {
                const result = await loginRetailer(email);
                if (!result.ok || !result.data) {
                    if (result.code === "RETAILER_INACTIVE") {
                        return "/login?error=RetailerInactive";
                    }
                    return result.status === 403
                        ? "/login?error=AccessDenied"
                        : "/login?error=ServerError";
                }
                // Lo recibe el callback jwt en este primer inicio de sesión
                user.portal = result.data;
                return true;
            } catch (error) {
                console.error("Error iniciando sesión del retailer:", error);
                return "/login?error=ServerError";
            }
        },

        async jwt({ token, user }) {
            if (user?.portal) {
                token.accessToken = user.portal.accessToken;
                token.retailerId = user.portal.id;
                token.retailerName = user.portal.name;
                token.retailerLogo = user.portal.logoUrl;
                token.retailerRole = user.portal.role;
            }
            return token;
        },

        async session({ session, token }) {
            session.retailer = {
                id: token.retailerId ?? "",
                name: token.retailerName ?? "",
                logoUrl: token.retailerLogo ?? null,
                role: token.retailerRole,
            };
            return session;
        },

        authorized({ auth, request: { nextUrl } }) {
            // /login siempre es accesible (muestra errores como sesión vencida)
            if (nextUrl.pathname === "/login") return true;
            if (!auth?.user) return false;
            // El repositor solo tiene la reposición (el backend igual rechaza su token en lo demás);
            // el dueño y los administradores entran a todo, incluida la reposición
            const stocker = auth.retailer?.role === "stocker";
            const inStock = nextUrl.pathname === "/stock" || nextUrl.pathname.startsWith("/stock/");
            if (stocker && !inStock) return Response.redirect(new URL("/stock", nextUrl));
            return true;
        },
    },
});
