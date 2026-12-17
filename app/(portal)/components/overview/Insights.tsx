import Link from "next/link";
import { Clock, Star, Trophy, type LucideIcon } from "lucide-react";

import type { Overview } from "@/services/portalService";

// 0 = lunes, igual que el mapa de calor
const DAYS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábados", "domingos"];
// Con muy pocas compras un "mejor horario" no dice nada
const MIN_SALES_FOR_PEAK = 5;

interface Insight {
    icon: LucideIcon;
    label: string;
    value: string;
    detail: string;
    href?: string;
}

const units = (n: number) => `${n.toLocaleString("es-AR")} ${n === 1 ? "unidad" : "unidades"}`;

/** Frases armadas solo con datos del resumen: nada estimado ni inventado. */
export function Insights({ data }: { data: Overview }) {
    const { topProducts, topDevices, heatmap, kpis } = data;
    const insights: Insight[] = [];

    const star = [...topProducts].sort((a, b) => b.units - a.units)[0];
    if (star) {
        insights.push({
            icon: Star,
            label: "Tu producto estrella",
            value: star.name,
            detail: `${units(star.units)} vendidas esta semana`,
            href: "/products",
        });
    }

    const { peak } = heatmap;
    if (peak && heatmap.total >= MIN_SALES_FOR_PEAK) {
        insights.push({
            icon: Clock,
            label: "Cuando más vendés",
            value: `Los ${DAYS[peak.day]} a las ${peak.hour} h`,
            detail: `Según las compras de los últimos ${heatmap.days} días`,
        });
    }

    const best = [...topDevices].sort((a, b) => b.transactions - a.transactions)[0];
    // Con una sola máquina no hay nada que comparar
    if (best && kpis.devices.total > 1) {
        insights.push({
            icon: Trophy,
            label: "Tu máquina más activa",
            value: best.name,
            detail: `${best.transactions.toLocaleString("es-AR")} ${best.transactions === 1 ? "compra" : "compras"} esta semana`,
            href: `/vendings/${best.id}`,
        });
    }

    if (insights.length === 0) return null;

    return (
        <section aria-label="Lo que está pasando en tu negocio">
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] md:gap-4">
                {insights.map(({ icon: Icon, label, value, detail, href }) => {
                    const body = (
                        <>
                            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                                <Icon className="size-5" />
                            </span>
                            <span className="min-w-0">
                                <span className="block text-xs font-medium text-muted-foreground">
                                    {label}
                                </span>
                                <span className="block truncate text-lg font-semibold tracking-tight">
                                    {value}
                                </span>
                                <span className="block text-xs text-muted-foreground">{detail}</span>
                            </span>
                        </>
                    );
                    const box =
                        "flex h-full items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4";
                    return (
                        <li key={label}>
                            {href ? (
                                <Link href={href} className={`${box} transition-all hover:border-primary/40 hover:shadow-md`}>
                                    {body}
                                </Link>
                            ) : (
                                <div className={box}>{body}</div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
