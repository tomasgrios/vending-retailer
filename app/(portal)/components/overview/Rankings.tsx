import Link from "next/link";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatCurrency } from "@/lib/format";
import type { Overview } from "@/services/portalService";

function Empty({ text }: { text: string }) {
    return (
        <div className="flex h-24 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
            {text}
        </div>
    );
}

export function TopProducts({ data }: { data: Overview }) {
    const max = Math.max(...data.topProducts.map((p) => p.units), 1);

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Productos más vendidos</CardTitle>
                <CardDescription>Lo que más se llevan, esta semana</CardDescription>
            </CardHeader>
            <CardContent>
                {data.topProducts.length === 0 ? (
                    <Empty text="Todavía no hay ventas esta semana." />
                ) : (
                    <ul className="space-y-4">
                        {data.topProducts.map((p) => (
                            <li key={p.name} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="truncate font-medium">{p.name}</span>
                                    <span className="shrink-0 text-muted-foreground tabular-nums">
                                        {p.units} u. · {formatCurrency(p.sales, data.currency)}
                                    </span>
                                </div>
                                <Progress value={(p.units / max) * 100} />
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}

export function TopDevices({ data }: { data: Overview }) {
    const max = Math.max(...data.topDevices.map((d) => d.transactions), 1);

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Tus máquinas más activas</CardTitle>
                <CardDescription>Por cantidad de compras, esta semana</CardDescription>
            </CardHeader>
            <CardContent>
                {data.topDevices.length === 0 ? (
                    <Empty text="Todavía no hay actividad esta semana." />
                ) : (
                    <ul className="space-y-4">
                        {data.topDevices.map((d) => (
                            <li key={d.id} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <Link
                                        href={`/vendings/${d.id}`}
                                        className="truncate font-medium hover:underline"
                                    >
                                        {d.name}
                                    </Link>
                                    <span className="shrink-0 text-muted-foreground tabular-nums">
                                        {d.transactions} op. · {formatCurrency(d.sales, data.currency)}
                                    </span>
                                </div>
                                <Progress value={(d.transactions / max) * 100} />
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
