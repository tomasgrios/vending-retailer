"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { translateError } from "@/lib/errors";
import {
    createPlanogram as createPlanogramApi,
    createProduct as createProductApi,
    getSeries as getSeriesFromApi,
    updateDevice as updateDeviceApi,
    updatePlanogram as updatePlanogramApi,
    updateProduct as updateProductApi,
    uploadRefillImage as uploadRefillImageApi,
    createTelegramLink,
    getPush,
    savePushPreferences,
    subscribePush,
    testPush,
    unsubscribePush,
    type PushStatus,
    getTelegram,
    saveTelegram,
    testTelegram,
    unlinkTelegram,
    type TelegramStatus,
    type DevicePayload,
    type PlanogramPayload,
    type SeriesRange,
} from "@/services/portalService";

/** Ejecuta una llamada al backend y devuelve { success, data | error } con el error ya traducido. */
async function run<T>(fn: () => Promise<T>, fallback: string) {
    try {
        return { success: true as const, data: await fn() };
    } catch (error) {
        // Una redirección (sesión vencida) no es un error de datos
        unstable_rethrow(error);
        return {
            success: false as const,
            error: translateError(error instanceof Error ? error.message : undefined, fallback),
        };
    }
}

/** Serie de ventas para el gráfico (el cliente cambia de rango sin recargar la página). */
export async function getSeries(range: SeriesRange) {
    const result = await run(() => getSeriesFromApi(range), "No se pudo cargar la serie de ventas");
    return result.success
        ? { success: true as const, data: result.data.data }
        : result;
}

type TelegramRequest =
    | { type: "status" | "link" | "test" | "unlink" }
    | { type: "preferences"; preferences: TelegramStatus };

export async function telegramAction(request: TelegramRequest) {
    const result = await run(
        (): Promise<{ data: TelegramStatus | { url: string } }> => {
            switch (request.type) {
                case "link":
                    return createTelegramLink();
                case "preferences":
                    return saveTelegram(request.preferences);
                case "test":
                    return testTelegram();
                case "unlink":
                    return unlinkTelegram();
                default:
                    return getTelegram();
            }
        },
        "No pudimos hablar con Telegram. Probá de nuevo.",
    );
    return result.success ? { success: true as const, data: result.data.data } : result;
}

type PushRequest =
    | { type: "status"; endpoint?: string }
    | { type: "subscribe"; subscription: unknown }
    | { type: "unsubscribe" | "test"; endpoint: string }
    | { type: "preferences"; endpoint: string; preferences: Pick<PushStatus, "sales" | "offline" | "weekly"> };

/** Notificaciones push de este dispositivo (el endpoint lo identifica). */
export async function pushAction(request: PushRequest) {
    const result = await run(
        (): Promise<{ data: PushStatus | { sent: boolean } }> => {
            switch (request.type) {
                case "subscribe":
                    return subscribePush(request.subscription);
                case "unsubscribe":
                    return unsubscribePush(request.endpoint);
                case "preferences":
                    return savePushPreferences(request.endpoint, request.preferences);
                case "test":
                    return testPush(request.endpoint);
                default:
                    return getPush(request.endpoint);
            }
        },
        "No pudimos activar los avisos. Probá de nuevo.",
    );
    return result.success ? { success: true as const, data: result.data.data } : result;
}

export async function uploadRefillImage(deviceId: string, formData: FormData) {
    const result = await run(
        () => uploadRefillImageApi(deviceId, formData),
        "No pudimos subir la imagen. Probá de nuevo.",
    );
    if (result.success) revalidatePath(`/vendings/${deviceId}`);
    return result.success ? { success: true as const } : result;
}

export async function createProduct(formData: FormData) {
    const result = await run(() => createProductApi(formData), "No se pudo crear el producto");
    if (result.success) revalidatePath("/products");
    return result.success ? { success: true as const, data: result.data.data } : result;
}

export async function updateProduct(id: string, formData: FormData) {
    const result = await run(() => updateProductApi(id, formData), "No se pudo guardar el producto");
    if (result.success) {
        revalidatePath("/products");
        revalidatePath("/planograms", "layout");
        revalidatePath("/vendings", "layout");
    }
    return result.success ? { success: true as const, data: result.data.data } : result;
}

export async function createPlanogram(payload: { name: string; description?: string }) {
    const result = await run(() => createPlanogramApi(payload), "No se pudo crear el planograma");
    if (result.success) revalidatePath("/planograms");
    return result.success ? { success: true as const, data: result.data.data } : result;
}

export async function updatePlanogram(id: string, payload: PlanogramPayload) {
    const result = await run(() => updatePlanogramApi(id, payload), "No se pudo guardar el planograma");
    if (result.success) {
        revalidatePath("/planograms", "layout");
        revalidatePath("/vendings", "layout");
    }
    return result.success ? { success: true as const, data: result.data.data } : result;
}

export async function updateDevice(id: string, payload: DevicePayload) {
    const result = await run(() => updateDeviceApi(id, payload), "No se pudo guardar el vending");
    if (result.success) {
        revalidatePath("/vendings", "layout");
        revalidatePath("/planograms", "layout");
        revalidatePath("/");
    }
    return result.success ? { success: true as const, data: result.data.data } : result;
}
