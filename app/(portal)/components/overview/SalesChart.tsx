"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";

import { getSeries } from "@/app/actions/portalActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Series, SeriesRange } from "@/services/portalService";

import { formatCurrency, percentChange } from "@/lib/format";

type Metric = "sales" | "transactions";

const RANGES: { value: SeriesRange; label: string; previous: string }[] = [
    { value: "24h", label: "24 horas", previous: "ayer" },
    { value: "7d", label: "7 días", previous: "la semana pasada" },
    { value: "30d", label: "30 días", previous: "los 30 días anteriores" },
];

const HEIGHT = 264;

const TZ = "America/Argentina/Buenos_Aires";
const weekdayFmt = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, weekday: "short" });
const dayFmt = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, day: "numeric" });
const dayMonthFmt = new Intl.DateTimeFormat("es-AR", { timeZone: TZ, day: "numeric", month: "short" });

/** Etiqueta del eje X en español, a partir del instante del bucket. */
function labelOf(
    b: { start: string; label: string },
    bucket: "hour" | "day",
    range: SeriesRange,
) {
    if (bucket === "hour") return b.label; // "13:00" no depende del idioma
    const t = new Date(b.start);
    return range === "7d"
        ? `${weekdayFmt.format(t).replace(".", "")} ${dayFmt.format(t)}`
        : dayMonthFmt.format(t).replace(".", "");
}
const M = { l: 56, r: 12, t: 22, b: 28 };
const REFRESH_MS = 60_000;

const compact = new Intl.NumberFormat("es-AR", {
    notation: "compact",
    maximumFractionDigits: 1,
});

/** Techo "redondo" del eje (1, 2, 5 × 10^k) para que las marcas sean legibles. */
function niceCeil(value: number) {
    if (value <= 0) return 1;
    const exp = Math.pow(10, Math.floor(Math.log10(value)));
    const f = value / exp;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * exp;
}

function Delta({ current, previous }: { current: number; previous: number }) {
    const change = percentChange(current, previous);
    if (change === null) {
        return (
            <Badge variant="outline" className={TONES.info.badge}>
                Nuevo
            </Badge>
        );
    }
    const Icon = change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown;
    const tone = change === 0 ? "neutral" : change > 0 ? "success" : "danger";
    return (
        <Badge variant="outline" className={TONES[tone].badge}>
            <Icon />
            {change > 0 ? "+" : ""}
            {change.toFixed(1)}%
        </Badge>
    );
}

export function SalesChart({ initial }: { initial: Series }) {
    const [range, setRange] = useState<SeriesRange>(initial.range);
    const [series, setSeries] = useState<Series>(initial);
    const [metric, setMetric] = useState<Metric>("sales");
    const [hover, setHover] = useState<number | null>(null);
    const [width, setWidth] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const box = useRef<HTMLDivElement>(null);
    const svg = useRef<SVGSVGElement>(null);

    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) =>
            setWidth(Math.floor(entry.contentRect.width)),
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    // Se pide la serie al cambiar de rango y se refresca cada minuto
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            const result = await getSeries(range);
            if (cancelled) return;
            if (result.success) {
                setSeries(result.data);
                setError(null);
            } else {
                setError(result.error);
            }
        };
        void load();
        const timer = setInterval(() => void load(), REFRESH_MS);
        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, [range]);

    // Mientras llega la serie del nuevo rango se muestra un esqueleto
    const ready = series.range === range;
    const { buckets, currency } = series;
    const money = metric === "sales";

    const value = (b: Series["buckets"][number]) =>
        money ? b.sales : b.transactions;
    const previous = (b: Series["buckets"][number]) =>
        money ? b.prevSales : b.prevTransactions;
    const format = (v: number) =>
        money ? formatCurrency(v, currency) : v.toLocaleString("es-AR");

    const n = buckets.length;
    const plotW = Math.max(width - M.l - M.r, 10);
    const plotH = HEIGHT - M.t - M.b;
    const band = plotW / Math.max(n, 1);
    const barW = Math.max(Math.min(band * 0.62, 44), 2);

    const max = niceCeil(
        Math.max(...buckets.map((b) => Math.max(value(b), previous(b))), 1) *
            1.08,
    );
    const y = (v: number) => M.t + plotH - (v / max) * plotH;
    const cx = (i: number) => M.l + band * (i + 0.5);

    const total = money ? series.totals.sales : series.totals.transactions;
    const prevTotal = money
        ? series.totals.prevSales
        : series.totals.prevTransactions;

    let peak = -1;
    buckets.forEach((b, i) => {
        if (value(b) > 0 && (peak < 0 || value(b) > value(buckets[peak]))) {
            peak = i;
        }
    });

    const labelStep = Math.max(
        1,
        Math.ceil(n / Math.max(1, Math.floor(plotW / 56))),
    );
    const rangeMeta = RANGES.find((r) => r.value === range) ?? RANGES[1];
    const hasData = total > 0 || prevTotal > 0;

    function handleMove(e: React.MouseEvent<SVGSVGElement>) {
        const rect = svg.current?.getBoundingClientRect();
        if (!rect) return;
        const mx = e.clientX - rect.left - M.l;
        if (mx < 0 || mx > plotW) {
            setHover(null);
            return;
        }
        setHover(Math.min(Math.floor(mx / band), n - 1));
    }

    const hovered = hover !== null ? buckets[hover] : null;
    const tipW = 196;
    const tipX =
        hover !== null
            ? cx(hover) + tipW + 16 > width
                ? cx(hover) - tipW - 10
                : cx(hover) + 10
            : 0;

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Ventas</CardTitle>
                <CardDescription>
                    {ready
                        ? `${formatCurrency(series.totals.sales, currency)} en ${series.totals.transactions.toLocaleString("es-AR")} ${series.totals.transactions === 1 ? "operación" : "operaciones"} en los últimos ${rangeMeta.label}`
                        : "Cargando..."}
                </CardDescription>
                <CardAction className="flex flex-wrap gap-1.5">
                    {RANGES.map((r) => (
                        <Button
                            key={r.value}
                            size="sm"
                            variant={range === r.value ? "secondary" : "outline"}
                            onClick={() => {
                                setHover(null);
                                setRange(r.value);
                            }}
                        >
                            {r.label}
                        </Button>
                    ))}
                </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex gap-1.5">
                    <Button
                        size="xs"
                        variant={money ? "secondary" : "outline"}
                        onClick={() => setMetric("sales")}
                    >
                        Ventas
                    </Button>
                    <Button
                        size="xs"
                        variant={!money ? "secondary" : "outline"}
                        onClick={() => setMetric("transactions")}
                    >
                        Operaciones
                    </Button>
                    <span className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                            <span className="size-2 rounded-sm bg-primary/70" />
                            Actual
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="h-0 w-4 border-t-2 border-dashed border-muted-foreground" />
                            vs {rangeMeta.previous}
                        </span>
                    </span>
                </div>

                <div ref={box} className="w-full min-w-0">
                    {!ready ? (
                        <Skeleton className="h-66" />
                    ) : error ? (
                        <p className="text-sm text-destructive">{error}</p>
                    ) : (
                        width > 0 && (
                            <svg
                                ref={svg}
                                width={width}
                                height={HEIGHT}
                                role="img"
                                aria-label={`${money ? "Ventas" : "Operaciones"} de los últimos ${rangeMeta.label}`}
                                onPointerMove={handleMove}
                                onPointerDown={handleMove}
                                onMouseLeave={() => setHover(null)}
                                className="overflow-visible"
                            >
                                <defs>
                                    <linearGradient id="sales-bar" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                                        <stop offset="100%" stopColor="currentColor" stopOpacity="0.35" />
                                    </linearGradient>
                                </defs>

                                {/* Grilla y eje Y */}
                                {[0, 1, 2, 3].map((g) => {
                                    const v = (max / 3) * (3 - g);
                                    const yy = M.t + (plotH / 3) * g;
                                    return (
                                        <g key={g}>
                                            <line
                                                x1={M.l}
                                                x2={M.l + plotW}
                                                y1={yy}
                                                y2={yy}
                                                strokeDasharray="3 3"
                                                className="stroke-border"
                                            />
                                            <text
                                                x={M.l - 8}
                                                y={yy + 4}
                                                textAnchor="end"
                                                className="fill-muted-foreground text-[11px] tabular-nums"
                                            >
                                                {money
                                                    ? compact.format(v)
                                                    : Math.round(v)}
                                            </text>
                                        </g>
                                    );
                                })}

                                {hovered && (
                                    <rect
                                        x={M.l + band * (hover as number)}
                                        y={M.t}
                                        width={band}
                                        height={plotH}
                                        className="fill-muted/60"
                                    />
                                )}

                                {/* Barras del período actual */}
                                {buckets.map((b, i) => {
                                    const h = Math.max(
                                        (value(b) / max) * plotH,
                                        value(b) > 0 ? 2 : 0,
                                    );
                                    return (
                                        <rect
                                            key={b.start}
                                            x={cx(i) - barW / 2}
                                            y={M.t + plotH - h}
                                            width={barW}
                                            height={h}
                                            rx={Math.min(barW / 3, 8)}
                                            fill="url(#sales-bar)"
                                            className={cn(
                                                "text-primary",
                                                i !== peak && i !== hover && "opacity-70",
                                            )}
                                        />
                                    );
                                })}

                                {/* Período anterior */}
                                <path
                                    d={buckets
                                        .map(
                                            (b, i) =>
                                                `${i === 0 ? "M" : "L"}${cx(i).toFixed(1)},${y(previous(b)).toFixed(1)}`,
                                        )
                                        .join(" ")}
                                    fill="none"
                                    strokeWidth={2}
                                    strokeDasharray="5 4"
                                    strokeLinejoin="round"
                                    className="stroke-muted-foreground"
                                />

                                {/* Pico */}
                                {peak >= 0 && (
                                    <text
                                        x={cx(peak)}
                                        y={y(value(buckets[peak])) - 6}
                                        textAnchor="middle"
                                        className={cn(
                                            "text-[10px] font-semibold",
                                            TONES.success.text,
                                            "fill-current",
                                        )}
                                    >
                                        Pico
                                    </text>
                                )}

                                {/* Eje X */}
                                {buckets.map((b, i) =>
                                    i % labelStep === 0 ? (
                                        <text
                                            key={b.start}
                                            x={cx(i)}
                                            y={HEIGHT - 8}
                                            textAnchor="middle"
                                            className="fill-muted-foreground text-[11px]"
                                        >
                                            {labelOf(b, series.bucket, range)}
                                        </text>
                                    ) : null,
                                )}

                                {!hasData && (
                                    <text
                                        x={M.l + plotW / 2}
                                        y={M.t + plotH / 2}
                                        textAnchor="middle"
                                        className="fill-muted-foreground text-sm"
                                    >
                                        Sin actividad en este período
                                    </text>
                                )}

                                {/* Tooltip */}
                                {hovered && (
                                    <g
                                        transform={`translate(${Math.max(tipX, 4)},${M.t + 4})`}
                                        pointerEvents="none"
                                    >
                                        <rect
                                            width={tipW}
                                            height={96}
                                            rx={8}
                                            className="fill-popover stroke-border"
                                        />
                                        <text
                                            x={10}
                                            y={20}
                                            className="fill-foreground text-xs font-semibold"
                                        >
                                            {labelOf(hovered, series.bucket, range)}
                                        </text>
                                        <text
                                            x={10}
                                            y={40}
                                            className="fill-foreground text-xs"
                                        >
                                            {`Ventas: ${formatCurrency(hovered.sales, currency)}`}
                                        </text>
                                        <text
                                            x={10}
                                            y={56}
                                            className="fill-foreground text-xs"
                                        >
                                            {`Operaciones: ${hovered.transactions}`}
                                        </text>
                                        <text
                                            x={10}
                                            y={76}
                                            className="fill-muted-foreground text-xs"
                                        >
                                            {`${rangeMeta.previous}: ${format(previous(hovered))}`}
                                        </text>
                                        <text
                                            x={10}
                                            y={90}
                                            className="fill-muted-foreground text-[11px]"
                                        >
                                            {(() => {
                                                const change = percentChange(
                                                    value(hovered),
                                                    previous(hovered),
                                                );
                                                return change === null
                                                    ? "Sin datos previos"
                                                    : `${change > 0 ? "+" : ""}${change.toFixed(1)}% vs anterior`;
                                            })()}
                                        </text>
                                    </g>
                                )}
                            </svg>
                        )
                    )}
                </div>

                {ready && (
                    <div className="grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3">
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Total
                            </p>
                            <p className="flex items-center gap-2 font-semibold tabular-nums">
                                {format(total)}
                                <Delta current={total} previous={prevTotal} />
                            </p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Mejor {series.bucket === "hour" ? "hora" : "día"}
                            </p>
                            <p className="font-semibold tabular-nums">
                                {peak >= 0 ? (
                                    <>
                                        {labelOf(buckets[peak], series.bucket, range)}
                                        <span className="ml-2 font-normal text-muted-foreground">
                                            {format(value(buckets[peak]))}
                                        </span>
                                    </>
                                ) : (
                                    "—"
                                )}
                            </p>
                        </div>
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                                Promedio por{" "}
                                {series.bucket === "hour" ? "hora" : "día"}
                            </p>
                            <p className="font-semibold tabular-nums">
                                {money
                                    ? formatCurrency(total / Math.max(n, 1), currency)
                                    : (total / Math.max(n, 1)).toFixed(1)}
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
