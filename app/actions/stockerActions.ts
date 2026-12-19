"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import * as api from "@/services/stockerService";
import { ApiError } from "@/services/apiClient";

const MESSAGES: Record<string, string> = {
    EMAIL_TAKEN: "Ese email ya está en uso.",
    INVALID_EMAIL: "Revisá el email.",
    NAME_REQUIRED: "Escribí el nombre.",
    WRONG_CODE: "Ese código no es el de esta máquina.",
    BUSY: "Otra persona la está reponiendo.",
    TOO_MANY_OPENS: "Llegaste al máximo de aperturas de esta visita.",
    TOO_MANY_VISITS: "Llegaste al máximo de visitas de hoy.",
    TOO_MANY_REPORTS: "Ya hay varios reportes abiertos de esta máquina.",
    DEVICE_OFFLINE: "La máquina está sin conexión.",
    DEVICE_BUSY: "La máquina está en uso. Esperá un momento.",
    DEVICE_DISABLED: "La máquina está deshabilitada.",
    DEVICE_MAINTENANCE: "La máquina está en actualización.",
    DEVICE_UNREACHABLE: "No pudimos comunicarnos con la máquina.",
    DOOR_OPEN: "La puerta sigue abierta. Cerrala y probá de nuevo en unos segundos.",
    PHOTO_REQUIRED: "Sacá la foto de cómo quedó.",
};

type Result = { success: true } | { success: false; error: string };

async function run(call: () => Promise<unknown>, path: string): Promise<Result> {
    try {
        await call();
        revalidatePath(path, "layout");
        return { success: true };
    } catch (error) {
        unstable_rethrow(error);
        const code = error instanceof ApiError ? error.code : undefined;
        return { success: false, error: MESSAGES[code ?? ""] ?? "No se pudo completar. Probá de nuevo." };
    }
}

export async function createStocker(input: { name: string; email: string; deviceIds: string[] }) {
    return run(() => api.createStocker(input), "/stockers");
}
export async function updateStocker(id: string, input: { enabled?: boolean; deviceIds?: string[] }) {
    return run(() => api.updateStocker(id, input), "/stockers");
}
export async function openDevice(id: string, code: string) {
    return run(() => api.openDevice(id, code), "/stock");
}
export async function finishVisit(id: string, form: FormData) {
    return run(() => api.finishVisit(id, form), "/stock");
}
export async function reportProblem(id: string, input: { kind: string; description: string }) {
    return run(() => api.reportProblem(id, input), "/stock");
}
