"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { ApiError } from "@/services/apiClient";
import * as api from "@/services/supportService";

const MESSAGES: Record<string, string> = {
    EMPTY_MESSAGE: "Escribí un mensaje.",
    SUBJECT_REQUIRED: "Escribí el asunto.",
    TOO_MANY_THREADS: "Tenés muchas consultas abiertas. Cerrá alguna antes de abrir otra.",
    TOO_MANY_MESSAGES: "Esta conversación llegó al máximo. Abrí una nueva.",
    INVALID_IMAGE: "Esa foto no se pudo adjuntar.",
};

async function run<T>(call: () => Promise<T>) {
    try {
        const data = await call();
        revalidatePath("/support", "layout");
        return { success: true as const, data };
    } catch (error) {
        unstable_rethrow(error);
        const code = error instanceof ApiError ? error.code : undefined;
        return { success: false as const, error: MESSAGES[code ?? ""] ?? "No se pudo enviar. Probá de nuevo." };
    }
}

export async function createThread(form: FormData) {
    const result = await run(() => api.createThread(form));
    return result.success ? { success: true as const, id: result.data.data.id } : result;
}
export async function replyThread(id: string, form: FormData) {
    const result = await run(() => api.replyThread(id, form));
    return result.success ? { success: true as const } : result;
}
export async function closeThread(id: string) {
    const result = await run(() => api.closeThread(id));
    return result.success ? { success: true as const } : result;
}
