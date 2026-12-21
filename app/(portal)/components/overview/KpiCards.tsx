import {
    CalendarRange,
    CircleDollarSign,
    Minus,
    Receipt,
    ShoppingCart,
    TrendingDown,
    TrendingUp,
    type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, percentChange, type Trend } from "@/lib/format";
import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Overview } from "@/services/portalService";

interface Kpi {
    label: string;
    value: string;
    badge: { label: string; trend: Trend; tone?: Tone };
    hint: string;
    icon: LucideIcon;
}

// Variación contra el mismo día de la semana anterior
function comparison(current: number, previous: number): Kpi["badge"] {
    const change = percentChange(current, previous);
    if (change === null) return { label: "Nuevo", trend: "up" };
    if (change === 0) return { label: "0%", trend: "flat" };
    return {
        label: `${change > 0 ? "+" : ""}${change.toFixed(1)}%`,
        trend: change > 0 ? "up" : "down",
    };
}

const TREND_ICON = { up: TrendingUp, down: TrendingDown, flat: Minus };
const TREND_TONE: Record<Trend, Tone> = { up: "success", down: "danger", flat: "neutral" };

const count = (n: number, one: string, many: string) =>
    `${n.toLocaleString("es-AR")} ${n === 1 ? one : many}`;

export function KpiCards({ data }: { data: Overview }) {
    const { kpis, currency } = data;
    const cards: Kpi[] = [
        {
            label: "Ventas de hoy",
            value: formatCurrency(kpis.salesToday, currency),
            badge: comparison(kpis.salesToday, kpis.salesSameDayLastWeek),
            hint: "vs. mismo día de la semana pasada",
            icon: CircleDollarSign,
        },
        {
            label: "Compras de hoy",
            value: kpis.transactionsToday.toLocaleString("es-AR"),
            badge: comparison(kpis.transactionsToday, kpis.transactionsSameDayLastWeek),
            hint: "vs. mismo día de la semana pasada",
            icon: ShoppingCart,
        },
        {
            label: "Ventas de la semana",
            value: formatCurrency(kpis.salesLast7d, currency),
            badge: {
                label: count(kpis.transactionsLast7d, "operación", "operaciones"),
                trend: "flat",
                tone: "info",
            },
            hint: kpis.refundsLast7d > 0 ? `últimos 7 días, ya restados ${formatCurrency(kpis.refundsLast7d, currency)} devueltos` : "últimos 7 días",
            icon: CalendarRange,
        },
        {
            label: "Ticket promedio",
            value: kpis.completed7d > 0 ? formatCurrency(kpis.avgTicket7d, currency) : "—",
            badge: {
                label: count(kpis.completed7d, "venta", "ventas"),
                trend: "flat",
                tone: "info",
            },
            hint: "completadas, últimos 7 días",
            icon: Receipt,
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
            {cards.map(({ label, value, badge, hint, icon: Icon }) => {
                const TrendIcon = TREND_ICON[badge.trend];
                const badgeTone = badge.tone ?? TREND_TONE[badge.trend];

                return (
                    <Card key={label} className="gap-3 p-4 sm:gap-4 sm:p-6">
                        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                            <div
                                className={cn(
                                    "flex shrink-0 items-center justify-center rounded-xl bg-primary/10 p-2.5 text-primary",
                                )}
                            >
                                <Icon className="size-5" />
                            </div>
                            <span className="text-sm font-medium text-muted-foreground">
                                {label}
                            </span>
                        </div>
                        <p className="text-2xl font-bold tracking-tight break-words tabular-nums sm:text-3xl">
                            {value}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Badge variant="outline" className={TONES[badgeTone].badge}>
                                <TrendIcon />
                                {badge.label}
                            </Badge>
                            {hint}
                        </div>
                    </Card>
                );
            })}
        </div>
    );
}
