import { cookies } from "next/headers";
import { decode } from "next-auth/jwt";

import { SESSION_COOKIE } from "@/lib/session-cookie";

/**
 * Valor crudo de la cookie de sesión. Auth.js la parte en `nombre.0`, `nombre.1`... si
 * pasa de ~4 KB, así que se vuelven a unir. (No se usa `getToken`: siempre busca el
 * nombre por defecto `authjs.session-token` e ignora el nombre propio de esta app.)
 */
async function sessionCookieValue() {
    const store = await cookies();
    const whole = store.get(SESSION_COOKIE)?.value;
    if (whole) return whole;

    const chunks = store
        .getAll()
        .filter((c) => c.name.startsWith(`${SESSION_COOKIE}.`))
        .sort((a, b) => Number(a.name.split(".").pop()) - Number(b.name.split(".").pop()));
    return chunks.length > 0 ? chunks.map((c) => c.value).join("") : undefined;
}

/**
 * Token del retailer para hablar con el backend. Se lee del JWT cifrado de la cookie,
 * solo en el servidor: nunca se incluye en la sesión que ve el navegador.
 */
export async function getPortalToken(): Promise<string | null> {
    const raw = await sessionCookieValue();
    if (!raw) return null;

    try {
        const token = await decode({
            token: raw,
            secret: process.env.AUTH_SECRET!,
            // Auth.js usa el nombre de la cookie como sal del JWT
            salt: SESSION_COOKIE,
        });
        return typeof token?.accessToken === "string" ? token.accessToken : null;
    } catch {
        // Cookie corrupta o de otra app (secreto distinto): se trata como sin sesión
        return null;
    }
}
