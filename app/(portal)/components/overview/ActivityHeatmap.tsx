"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Overview } from "@/services/portalService";

const DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

// De más claro a más intenso, según qué tan cerca está del horario más activo
const LEVELS = [
    "bg-muted/50",
    "bg-primary/20",
    "bg-primary/40",
    "bg-primary/65",
    "bg-primary",
];

const levelOf = (count: number, max: number) => {
    if (count === 0 || max === 0) return 0;
    const ratio = count / max;
    return ratio <= 0.25 ? 1 : ratio <= 0.5 ? 2 : ratio <= 0.75 ? 3 : 4;
};

const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Cuándo se vende: operaciones por día de la semana y hora (últimas 4 semanas). */
export function ActivityHeatmap({
    heatmap,
}: {
    heatmap: Overview["heatmap"];
}) {
    const { grid, peak, total, days } = heatmap;
    const [hover, setHover] = useState<{ day: number; hour: number } | null>(
        null,
    );

    const weeks = Math.max(days / 7, 1);
    const max = peak?.count ?? 0;

    const dayTotals = grid.map((hours) => hours.reduce((a, b) => a + b, 0));
    const hourTotals = HOURS.map((h) =>
        grid.reduce((acc, hours) => acc + hours[h], 0),
    );
    const busiestDay = dayTotals.indexOf(Math.max(...dayTotals));
    const busiestHour = hourTotals.indexOf(Math.max(...hourTotals));

    const shown = hover ?? peak;
    const shownCount = shown ? grid[shown.day][shown.hour] : 0;

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Cuándo se vende</CardTitle>
                <CardDescription>
                    Operaciones por día de la semana y hora, últimos {days} días
                </CardDescription>
                {total > 0 && peak && (
                    <CardAction>
                        <Badge variant="outline" className={TONES.violet.badge}>
                            Pico: {DAYS[peak.day]} {hourLabel(peak.hour)}
                        </Badge>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
                {total === 0 ? (
                    <div className="flex h-40 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                        Sin operaciones en los últimos {days} días.
                    </div>
                ) : (
                    <>
                        <div
                            className="grid grid-cols-[2.25rem_repeat(24,minmax(0,1fr))] gap-1"
                            onMouseLeave={() => setHover(null)}
                        >
                            {/* Encabezado de horas */}
                            <span />
                            {HOURS.map((h) => (
                                <span
                                    key={h}
                                    className="text-center text-[10px] text-muted-foreground tabular-nums"
                                >
                                    {h % 3 === 0 ? h : ""}
                                </span>
                            ))}

                            {grid.map((hours, day) => (
                                <div key={day} className="contents">
                                    <span className="self-center text-xs text-muted-foreground">
                                        {DAYS[day]}
                                    </span>
                                    {hours.map((count, hour) => (
                                        <div
                                            key={hour}
                                            title={`${DAYS[day]} ${hourLabel(hour)}: ${count} ${count === 1 ? "operación" : "operaciones"}`}
                                            onMouseEnter={() =>
                                                setHover({ day, hour })
                                            }
                                            className={cn(
                                                "aspect-square rounded-[4px] transition-colors",
                                                LEVELS[levelOf(count, max)],
                                                peak?.day === day &&
                                                    peak.hour === hour &&
                                                    "ring-2 ring-primary ring-offset-1 ring-offset-card",
                                                hover?.day === day &&
                                                    hover.hour === hour &&
                                                    "ring-2 ring-foreground/60",
                                            )}
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-sm">
                            <p className="min-h-5">
                                {shown && (
                                    <>
                                        <span className="font-medium">
                                            {DAYS[shown.day]}{" "}
                                            {hourLabel(shown.hour)}–
                                            {hourLabel((shown.hour + 1) % 24)}
                                        </span>
                                        <span className="text-muted-foreground">
                                            {" · "}
                                            {shownCount} {shownCount === 1 ? "operación" : "operaciones"} ·{" "}
                                            {(shownCount / weeks).toFixed(1)}{" "}
                                            por {DAYS[shown.day]}
                                        </span>
                                    </>
                                )}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                Menos
                                {LEVELS.map((cls, i) => (
                                    <span
                                        key={i}
                                        className={cn("size-3 rounded-[3px]", cls)}
                                    />
                                ))}
                                Más
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Día más activo
                                </p>
                                <p className="font-semibold">
                                    {DAYS[busiestDay]}
                                    <span className="ml-2 font-normal text-muted-foreground tabular-nums">
                                        {dayTotals[busiestDay]} operaciones
                                    </span>
                                </p>
                            </div>
                            <div className="rounded-lg border p-3">
                                <p className="text-xs text-muted-foreground">
                                    Hora más activa
                                </p>
                                <p className="font-semibold">
                                    {hourLabel(busiestHour)}
                                    <span className="ml-2 font-normal text-muted-foreground tabular-nums">
                                        {hourTotals[busiestHour]} operaciones
                                    </span>
                                </p>
                            </div>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
