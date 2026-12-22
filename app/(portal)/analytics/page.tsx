import Link from "next/link";
import { ChartColumn, Clock, PackageX, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, percentChange } from "@/lib/format";
import { CLAIM_REASON_LABEL } from "@/lib/meta";
import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import { getInsights } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";
import { DailyBars } from "./DailyBars";

const PERIODS = [7, 30, 90];
const pct = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);

function Delta({ current, previous, inverse = false }: { current: number; previous: number; inverse?: boolean }) {
    const change = percentChange(current, previous);
    if (change === null) return <Badge variant="outline" className={TONES.info.badge}>Nuevo</Badge>;
    if (change === 0) return <Badge variant="outline" className={TONES.neutral.badge}>0%</Badge>;
    // En reclamos, subir es malo
    const good = inverse ? change < 0 : change > 0;
    return (
        <Badge variant="outline" className={TONES[good ? "success" : "danger"].badge}>
            {change > 0 ? "+" : ""}
            {change.toFixed(1)}%
        </Badge>
    );
}

function Kpi({ label, value, hint, badge, tone = "info" }: { label: string; value: string; hint?: string; badge?: React.ReactNode; tone?: Tone }) {
    return (
        <Card className="gap-2 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-muted-foreground">{label}</span>
                {badge}
            </div>
            <p className={cn("text-2xl font-bold tracking-tight tabular-nums sm:text-3xl", tone === "danger" && TONES.danger.text)}>{value}</p>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </Card>
    );
}

function Empty({ text }: { text: string }) {
    return <div className="flex h-24 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">{text}</div>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
    const requested = Number((await searchParams).days);
    const days = PERIODS.includes(requested) ? requested : 30;
    const { data } = await getInsights(days);
    const { kpis, currency } = data;
    const money = (n: number) => formatCurrency(n, currency);
    const maxUnits = Math.max(...data.topProducts.map((p) => p.units), 1);
    const previousLabel = `los ${days} días anteriores`;

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeader
                icon={ChartColumn}
                title="Analítica"
                description="Cómo le va a tu negocio, comparado con el período anterior."
                action={
                    <div className="flex gap-1">
                        {PERIODS.map((p) => (
                            <Button key={p} size="sm" variant={p === days ? "default" : "outline"} nativeButton={false} render={<Link href={`/analytics?days=${p}`} />}>
                                {p} días
                            </Button>
                        ))}
                    </div>
                }
            />

            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                <Kpi label="Ventas netas" value={money(kpis.netSales)} badge={<Delta current={kpis.netSales} previous={kpis.prevNetSales} />} hint={`Vendido ${money(kpis.sales)}${kpis.refunded > 0 ? ` · devuelto ${money(kpis.refunded)}` : ""}`} />
                <Kpi label="Compras" value={kpis.orders.toLocaleString("es-AR")} badge={<Delta current={kpis.orders} previous={kpis.prevOrders} />} hint={`vs. ${previousLabel}`} />
                <Kpi label="Ticket promedio" value={kpis.orders ? money(kpis.avgTicket) : "—"} badge={<Delta current={kpis.avgTicket} previous={kpis.prevAvgTicket} />} hint="por compra completada" />
                <Kpi label="Clientes" value={kpis.customers.toLocaleString("es-AR")} hint={kpis.customers ? `${pct(kpis.returningRate)} ya habían comprado antes` : "Sin compras en el período"} />
                <Kpi
                    label="Reclamos"
                    value={kpis.claims.toLocaleString("es-AR")}
                    badge={<Delta current={kpis.claims} previous={kpis.prevClaims} inverse />}
                    hint={kpis.claimRate === null ? "Sin compras" : `${(kpis.claimRate * 100).toFixed(1)}% de las compras`}
                    tone={kpis.claimRate !== null && kpis.claimRate > 0.05 ? "danger" : "info"}
                />
                <Kpi label="Devoluciones" value={money(kpis.refunded)} hint={kpis.refundCount ? `${kpis.refundCount} ${kpis.refundCount === 1 ? "devolución" : "devoluciones"}` : "Ninguna en el período"} />
                <Kpi label="Calificación" value={kpis.ratingAvg === null ? "—" : `${kpis.ratingAvg.toFixed(1)} / 5`} hint={kpis.ratingCount ? `${kpis.ratingCount} ${kpis.ratingCount === 1 ? "opinión" : "opiniones"}` : "Todavía sin opiniones"} />
                <Kpi label="Encontraron todo" value={pct(kpis.foundAllRate)} hint="de quienes dejaron su opinión" />
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Ventas netas por día</CardTitle>
                    <CardDescription>Lo vendido menos lo devuelto ese día. Pasá el cursor por una barra para ver el detalle.</CardDescription>
                </CardHeader>
                <CardContent>
                    <DailyBars daily={data.daily} currency={currency} />
                </CardContent>
            </Card>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle>Productos más vendidos</CardTitle>
                        <CardDescription>Por unidades, en los últimos {days} días</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.topProducts.length === 0 ? (
                            <Empty text="Sin ventas en el período." />
                        ) : (
                            <ul className="space-y-4">
                                {data.topProducts.map((p) => (
                                    <li key={p.name} className="space-y-1.5">
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="truncate font-medium">{p.name}</span>
                                            <span className="shrink-0 text-muted-foreground tabular-nums">
                                                {p.units} u. · {money(p.sales)}
                                            </span>
                                        </div>
                                        <Progress value={(p.units / maxUnits) * 100} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle>Máquinas</CardTitle>
                        <CardDescription>Cuánto vendió cada una y si tuvo problemas</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.devices.length === 0 ? (
                            <Empty text="Sin ventas en el período." />
                        ) : (
                            <ul className="divide-y text-sm">
                                {data.devices.map((d) => (
                                    <li key={d.id} className="flex items-center justify-between gap-3 py-2.5">
                                        <Link href={`/vendings/${d.id}`} className="min-w-0 truncate font-medium hover:underline">
                                            {d.name}
                                        </Link>
                                        <span className="flex shrink-0 items-center gap-2 text-muted-foreground tabular-nums">
                                            {d.claims > 0 && (
                                                <Badge variant="outline" className={TONES.violet.badge}>
                                                    {d.claims} {d.claims === 1 ? "reclamo" : "reclamos"}
                                                </Badge>
                                            )}
                                            {d.refunds > 0 && (
                                                <Badge variant="outline" className={TONES.info.badge}>
                                                    Devuelto {money(d.refunds)}
                                                </Badge>
                                            )}
                                            <span className="text-foreground">{money(d.sales)}</span>
                                            <span>· {d.orders} {d.orders === 1 ? "compra" : "compras"}</span>
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="size-4 text-primary" />
                            Se agota pronto
                        </CardTitle>
                        <CardDescription>Según lo que se vendió en las últimas dos semanas</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!data.stockCover || data.stockCover.length === 0 ? (
                            <Empty text="Nada por agotarse en los próximos 7 días (o todavía no cargaste el stock)." />
                        ) : (
                            <ul className="divide-y text-sm">
                                {data.stockCover.map((s) => (
                                    <li key={`${s.deviceId}-${s.productName}`} className="flex items-center justify-between gap-3 py-2.5">
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium">{s.productName}</span>
                                            <span className="block truncate text-xs text-muted-foreground">{s.deviceName}</span>
                                        </span>
                                        <Badge variant="outline" className={TONES[s.daysLeft <= 2 ? "danger" : "warning"].badge}>
                                            {s.quantity} {s.quantity === 1 ? "queda" : "quedan"} · ~{Math.max(1, Math.round(s.daysLeft))} {Math.round(s.daysLeft) <= 1 ? "día" : "días"}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <PackageX className="size-4 text-primary" />
                            Sin ventas
                        </CardTitle>
                        <CardDescription>Productos de tus planogramas que no se vendieron en {days} días</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {!data.unsold || data.unsold.length === 0 ? (
                            <Empty text="Todo lo que ofrecés se vendió al menos una vez." />
                        ) : (
                            <>
                                <ul className="flex flex-wrap gap-2">
                                    {data.unsold.map((name) => (
                                        <li key={name}>
                                            <Badge variant="outline" className={TONES.neutral.badge}>
                                                {name}
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                                {(data.unsoldCount ?? 0) > data.unsold.length && (
                                    <p className="mt-3 text-xs text-muted-foreground">Y {(data.unsoldCount ?? 0) - data.unsold.length} más.</p>
                                )}
                                <p className="mt-3 text-xs text-muted-foreground">Revisá el precio o el lugar en el que están, o reemplazalos por algo que se mueva más.</p>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TriangleAlert className="size-4 text-primary" />
                            Por qué reclaman
                        </CardTitle>
                        <CardDescription>Motivos de los reclamos del período</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.claimReasons.length === 0 ? (
                            <Empty text="Sin reclamos en el período." />
                        ) : (
                            <ul className="space-y-3 text-sm">
                                {data.claimReasons.map((r) => (
                                    <li key={r.reason} className="flex items-center justify-between gap-3">
                                        <span>{CLAIM_REASON_LABEL[r.reason] ?? r.reason}</span>
                                        <Badge variant="outline" className={TONES.violet.badge}>
                                            {r.count}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Card className="min-w-0">
                    <CardHeader>
                        <CardTitle>Lo que piden tus clientes</CardTitle>
                        <CardDescription>Lo que les faltó o lo que les gustaría encontrar</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {data.feedback.length === 0 ? (
                            <Empty text="Todavía no dejaron comentarios." />
                        ) : (
                            <ul className="space-y-3 text-sm">
                                {data.feedback.map((f, i) => (
                                    <li key={i} className="space-y-0.5">
                                        {f.missing && (
                                            <p>
                                                <span className="text-muted-foreground">Les faltó:</span> {f.missing}
                                            </p>
                                        )}
                                        {f.wish && (
                                            <p>
                                                <span className="text-muted-foreground">Les gustaría:</span> {f.wish}
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
