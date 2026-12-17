/** Atajos de período para filtrar ventas, en hora de Argentina (UTC-3, sin horario de verano). */
export const PERIODS = [
    { value: "today", label: "Hoy" },
    { value: "yesterday", label: "Ayer" },
    { value: "7d", label: "Últimos 7 días" },
    { value: "30d", label: "Últimos 30 días" },
    { value: "month", label: "Este mes" },
] as const;

export type Period = (typeof PERIODS)[number]["value"];

const dayFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
});

const shift = (day: string, days: number) => {
    const [y, m, d] = day.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

/** Convierte un atajo en el rango `from`/`to` (YYYY-MM-DD) que entiende el backend. */
export function periodRange(period: string | undefined, now = new Date()) {
    const today = dayFmt.format(now);
    switch (period) {
        case "today":
            return { from: today, to: today };
        case "yesterday":
            return { from: shift(today, -1), to: shift(today, -1) };
        case "7d":
            return { from: shift(today, -6), to: today };
        case "30d":
            return { from: shift(today, -29), to: today };
        case "month":
            return { from: `${today.slice(0, 8)}01`, to: today };
        default:
            return {};
    }
}
