/**
 * Tintes semánticos definidos en CLAUDE.md.
 * - badge: para <Badge variant="outline" className={...} />
 * - box:   contenedor de ícono (KPI cards)
 * - text:  color de texto / ícono
 * - dot:   indicador circular de estado
 *
 * Cada tono lleva variante light (700, más oscura para contraste sobre fondo
 * claro) y dark (400, brillante sobre fondo oscuro).
 */
export type Tone =
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "violet"
    | "neutral";

export const TONES: Record<
    Tone,
    { badge: string; box: string; text: string; dot: string }
> = {
    success: {
        badge: "bg-emerald-500/15 text-emerald-700 border-emerald-600/30 dark:text-emerald-400 dark:border-emerald-500/30",
        box: "bg-emerald-500/15 border-emerald-600/30 dark:border-emerald-500/30",
        text: "text-emerald-700 dark:text-emerald-400",
        dot: "bg-emerald-500 dark:bg-emerald-400",
    },
    warning: {
        badge: "bg-amber-500/15 text-amber-700 border-amber-600/30 dark:text-amber-400 dark:border-amber-500/30",
        box: "bg-amber-500/15 border-amber-600/30 dark:border-amber-500/30",
        text: "text-amber-700 dark:text-amber-400",
        dot: "bg-amber-500 dark:bg-amber-400",
    },
    danger: {
        badge: "bg-red-500/15 text-red-700 border-red-600/30 dark:text-red-400 dark:border-red-500/30",
        box: "bg-red-500/15 border-red-600/30 dark:border-red-500/30",
        text: "text-red-700 dark:text-red-400",
        dot: "bg-red-500 dark:bg-red-400",
    },
    info: {
        badge: "bg-blue-500/15 text-blue-700 border-blue-600/30 dark:text-blue-400 dark:border-blue-500/30",
        box: "bg-blue-500/15 border-blue-600/30 dark:border-blue-500/30",
        text: "text-blue-700 dark:text-blue-400",
        dot: "bg-blue-500 dark:bg-blue-400",
    },
    violet: {
        badge: "bg-violet-500/15 text-violet-700 border-violet-600/30 dark:text-violet-400 dark:border-violet-500/30",
        box: "bg-violet-500/15 border-violet-600/30 dark:border-violet-500/30",
        text: "text-violet-700 dark:text-violet-400",
        dot: "bg-violet-500 dark:bg-violet-400",
    },
    neutral: {
        badge: "bg-zinc-500/15 text-zinc-600 border-zinc-600/30 dark:text-zinc-400 dark:border-zinc-500/30",
        box: "bg-zinc-500/15 border-zinc-600/30 dark:border-zinc-500/30",
        text: "text-zinc-600 dark:text-zinc-400",
        dot: "bg-zinc-500 dark:bg-zinc-400",
    },
};
