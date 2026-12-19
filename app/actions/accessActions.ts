"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { ApiError } from "@/services/apiClient";
import * as api from "@/services/portalService";

const MESSAGES: Record<string, string> = {
    EMAIL_TAKEN: "Ese email ya está en uso.",
    INVALID_EMAIL: "Revisá el email.",
    NAME_REQUIRED: "Escribí el nombre.",
    NOT_OWNER: "Solo el dueño puede cambiar los accesos.",
    TOO_MANY_ADMINS: "Llegaste al máximo de administradores.",
};

type Result = { success: true } | { success: false; error: string };

async function run(call: () => Promise<unknown>): Promise<Result> {
    try {
        await call();
        revalidatePath("/settings");
        return { success: true };
    } catch (error) {
        unstable_rethrow(error);
        const code = error instanceof ApiError ? error.code : undefined;
        return { success: false, error: MESSAGES[code ?? ""] ?? "No se pudo completar. Probá de nuevo." };
    }
}

export async function addAdmin(input: { name: string; email: string }) {
    return run(() => api.addAdmin(input));
}
export async function removeAdmin(id: string) {
    return run(() => api.removeAdmin(id));
}
