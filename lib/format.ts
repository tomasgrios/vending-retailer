/** Pesos enteros sin decimales ($ 1.000) y con centavos solo si los hay ($ 250,50). */
export const formatCurrency = (value: number, currency = "ARS") =>
    new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency,
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
        maximumFractionDigits: 2,
    }).format(value);

const dateTime = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});
const dateOnly = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    day: "numeric",
    month: "long",
    year: "numeric",
});

export const formatDateTime = (date: string | Date) => dateTime.format(new Date(date));
export const formatDate = (date: string | Date) => dateOnly.format(new Date(date));

export type Trend = "up" | "down" | "flat";

/** Variación porcentual contra el período anterior (null = sin base de comparación). */
export function percentChange(current: number, previous: number) {
    if (previous === 0) return current === 0 ? 0 : null;
    return ((current - previous) / previous) * 100;
}

/** Cuánto pasó entre dos momentos, ej. "4 min 20 s". */
export function formatDuration(from: string, to: string) {
    const seconds = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 1000));
    const minutes = Math.floor(seconds / 60);
    return minutes === 0 ? `${seconds} s` : `${minutes} min ${seconds % 60} s`;
}
