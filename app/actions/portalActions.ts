"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { translateError } from "@/lib/errors";
import {
    createPlanogram as createPlanogramApi,
    createProduct as createProductApi,
    getSeries as getSeriesFromApi,
    updateDevice as updateDeviceApi,
    searchAddress as searchAddressApi,
    reverseAddress as reverseAddressApi,
    saveStock,
    fetchRemoteImage,
    updatePlanogram as updatePlanogramApi,
    updateProduct as updateProductApi,
    uploadRefillImage as uploadRefillImageApi,
    getPush,
    savePushPreferences,
    subscribePush,
    testPush,
    unsubscribePush,
    type PushStatus,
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

type PushRequest =
    | { type: "status"; endpoint?: string }
    | { type: "subscribe"; subscription: unknown }
    | { type: "unsubscribe" | "test"; endpoint: string }
    | { type: "preferences"; endpoint: string; preferences: Pick<PushStatus, "sales" | "offline" | "weekly" | "stock"> };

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

/** Baja una foto arrastrada desde la web; null si el enlace no sirve. */
export async function downloadImage(url: string) {
    const result = await run(() => fetchRemoteImage(url), "No pudimos bajar la imagen.");
    return result.success ? result.data.data : null;
}

export async function updateStock(deviceId: string, items: Parameters<typeof saveStock>[1]) {
    const result = await run(() => saveStock(deviceId, items), "No pudimos guardar el stock. Probá de nuevo.");
    if (result.success) {
        revalidatePath("/vendings", "layout");
        revalidatePath("/");
    }
    return result.success ? { success: true as const } : result;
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

/** Lugares que coinciden con una dirección escrita. */
export async function searchAddress(text: string) {
    const result = await run(() => searchAddressApi(text), "No se pudo buscar la dirección");
    return result.success ? { success: true as const, results: result.data.data.results } : result;
}

/** Dirección de un punto del mapa. */
export async function reverseAddress(latitude: number, longitude: number) {
    const result = await run(() => reverseAddressApi(latitude, longitude), "No se pudo obtener la dirección");
    return result.success ? { success: true as const, address: result.data.data.address } : result;
}
