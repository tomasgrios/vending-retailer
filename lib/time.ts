const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 24 * 60 * 60 * 1000],
    ["hour", 60 * 60 * 1000],
    ["minute", 60 * 1000],
];

const formatter = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

/** "hace 5 minutos", "ayer"... Devuelve "Nunca" si no hay fecha. */
export function timeAgo(date?: string | Date | null): string {
    if (!date) return "Nunca";
    const diff = new Date(date).getTime() - Date.now();

    for (const [unit, ms] of UNITS) {
        if (Math.abs(diff) >= ms) {
            return formatter.format(Math.round(diff / ms), unit);
        }
    }
    return "recién";
}
