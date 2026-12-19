import { notFound, redirect, unstable_rethrow } from "next/navigation";

import { getPortalToken } from "@/lib/portal-token";

const API_URL = process.env.API_URL;

/** Error de la API con su status y código estable (ej. RETAILER_INACTIVE). */
export class ApiError extends Error {
    constructor(
        message: string,
        public readonly status?: number,
        public readonly code?: string,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

/**
 * fetch contra el portal del backend (solo servidor). Envía el token del retailer;
 * el backend deduce el retailer de ese token, por eso NUNCA se manda un retailerId.
 * Si la sesión venció o el retailer fue dado de baja, vuelve al login.
 */
export async function apiFetch<T>(
    path: string,
    init: {
        query?: Record<string, unknown>;
        method?: "GET" | "POST" | "PATCH" | "DELETE";
        /** String (JSON) o FormData (imágenes). Con FormData NO se fija Content-Type: lo arma fetch. */
        body?: string | FormData;
    } = {},
): Promise<T> {
    const token = await getPortalToken();
    if (!token) redirect("/api/session-expired?reason=expired");

    const url = new URL(`${API_URL}/portal${path}`);
    for (const [key, value] of Object.entries(init.query ?? {})) {
        if (value !== undefined && value !== null && value !== "") {
            url.searchParams.append(key, String(value));
        }
    }

    const res = await fetch(url.toString(), {
        method: init.method ?? "GET",
        body: init.body,
        cache: "no-store",
        headers: {
            Authorization: `Bearer ${token}`,
            ...(typeof init.body === "string" ? { "Content-Type": "application/json" } : {}),
        },
    });

    if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
            error?: string;
            code?: string;
        };
        if (res.status === 401) redirect("/api/session-expired?reason=expired");
        if (res.status === 403 && body.code === "RETAILER_INACTIVE") {
            redirect("/api/session-expired?reason=inactive");
        }
        throw new ApiError(
            body.error ?? `Falló la consulta (${res.status})`,
            res.status,
            body.code,
        );
    }

    return res.json() as Promise<T>;
}

/** Convierte un 404 del backend en la página "no encontrada" de Next (deja pasar todo lo demás). */
export async function orNotFound<T>(promise: Promise<T>): Promise<T> {
    try {
        return await promise;
    } catch (error) {
        unstable_rethrow(error);
        if (error instanceof ApiError && error.status === 404) notFound();
        throw error;
    }
}
