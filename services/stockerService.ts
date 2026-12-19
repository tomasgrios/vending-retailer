import { apiFetch } from "./apiClient";

/* Repositores: lo que usa el comercio para administrarlos y lo que ve el repositor. */

export interface Stocker {
    id: string;
    name: string;
    email: string;
    enabled: boolean;
    deviceIds: string[];
    lastLoginAt: string | null;
}

export interface Visit {
    id: string;
    device: string | null;
    stocker: string | null;
    startedAt: string;
    finishedAt: string | null;
    opens: number;
    /** Unidades que dijo haber cargado */
    units: number;
    /** Unidades retiradas (vencidas, dañadas) */
    removed: number;
    note: string | null;
    photo: { url: string } | null;
}

export interface StockDevice {
    id: string;
    name: string;
    description: string | null;
    online: boolean;
    maintenance: boolean;
    latitude: number | null;
    longitude: number | null;
}

export interface StockProduct {
    id: string;
    name: string;
    ean: string;
    idealQuantity: number | null;
    imageUrl: string | null;
    /** Stock teórico; null = nunca se cargó */
    quantity: number | null;
    low: boolean;
}

/** Última apertura de la visita en curso */
export interface Recording {
    id: string;
    /** Segundos desde que se abrió la puerta; null = todavía no se abrió */
    openedSeconds: number | null;
    doorClosed: boolean;
    state: "recording" | "closed" | "not_opened" | "failed" | "timeout";
}

export interface StockDeviceDetail extends StockDevice {
    planogram: { name: string; products: StockProduct[] } | null;
    photo: { url: string; uploadedAt: string } | null;
    visit: { id: string; startedAt: string; opens: number; recording: Recording | null } | null;
    asked: { missing: string[]; wished: string[] };
}

export const getStockers = () => apiFetch<{ data: Stocker[] }>("/stockers");
export const getVisits = () => apiFetch<{ data: Visit[] }>("/restock-visits");
export const createStocker = (input: { name: string; email: string; deviceIds: string[] }) =>
    apiFetch("/stockers", { method: "POST", body: JSON.stringify(input) });
export const updateStocker = (id: string, input: { enabled?: boolean; deviceIds?: string[] }) =>
    apiFetch(`/stockers/${id}`, { method: "PATCH", body: JSON.stringify(input) });

export const getStockHome = () =>
    apiFetch<{ data: { name: string; devices: (StockDevice & { lastVisitAt: string | null; lowStock: number })[] } }>("/stocker/home");
export const getStockDevice = (id: string) => apiFetch<{ data: StockDeviceDetail }>(`/stocker/devices/${id}`);
export const openDevice = (id: string, code: string) =>
    apiFetch(`/stocker/devices/${id}/open`, { method: "POST", body: JSON.stringify({ code }) });
export const finishVisit = (id: string, form: FormData) => apiFetch(`/stocker/visits/${id}/finish`, { method: "POST", body: form });
export const reportProblem = (id: string, input: { kind: string; description: string }) =>
    apiFetch(`/stocker/devices/${id}/report`, { method: "POST", body: JSON.stringify(input) });
