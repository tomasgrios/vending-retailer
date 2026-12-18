import Link from "next/link";
import { MessageSquareHeart, PackageCheck, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import { getFeedback } from "@/services/feedbackService";
import { getDevices } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";
import { HandledButton } from "./HandledButton";

const Stars = ({ rating }: { rating: number }) => (
    <span className={rating <= 2 ? TONES.danger.text : "text-primary"} aria-label={`${rating} de 5`}>
        {"★".repeat(rating)}
        <span className="text-muted-foreground/40">{"★".repeat(5 - rating)}</span>
    </span>
);

export default async function Page({ searchParams }: { searchParams: Promise<{ deviceId?: string; low?: string }> }) {
    const { deviceId, low } = await searchParams;
    const [{ data }, devices] = await Promise.all([getFeedback(deviceId), getDevices()]);
    const comments = data.comments.filter((c) => (low ? c.rating <= 3 : true));

    const href = (next: { deviceId?: string; low?: string }) => {
        const query = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]);
        return `/feedback${query.size ? `?${query}` : ""}`;
    };
    const chip = (label: string, active: boolean, to: string) => (
        <Button key={label} size="sm" variant={active ? "default" : "outline"} className="rounded-full" nativeButton={false} render={<Link href={to} />}>
            {label}
        </Button>
    );

    return (
        <div className="space-y-6">
            <PageHeader icon={MessageSquareHeart} title="Opiniones" description="Lo que dicen quienes compran, últimos 90 días." />

            <div className="flex flex-wrap gap-2">
                {chip("Todas las máquinas", !deviceId, href({ low }))}
                {devices.data.map((d) => chip(d.name, deviceId === d.id, href({ deviceId: d.id, low })))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
                <Card className="flex-row items-center gap-3 p-4">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Star className="size-5" />
                    </span>
                    <div>
                        <p className="text-xs text-muted-foreground">Puntaje promedio</p>
                        <p className="text-2xl font-bold tabular-nums">
                            {data.average === null ? "—" : data.average.toLocaleString("es-AR", { maximumFractionDigits: 1 })}
                            <span className="text-sm font-normal text-muted-foreground"> · {data.count} {data.count === 1 ? "opinión" : "opiniones"}</span>
                        </p>
                    </div>
                </Card>
                <Card className="flex-row items-center gap-3 p-4">
                    <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <PackageCheck className="size-5" />
                    </span>
                    <div>
                        <p className="text-xs text-muted-foreground">Encontraron todo</p>
                        <p className="text-2xl font-bold tabular-nums">{data.foundAll === null ? "—" : `${Math.round(data.foundAll * 100)}%`}</p>
                    </div>
                </Card>
            </div>

            <Card className="gap-3 p-5">
                <div>
                    <h2 className="font-semibold">Lo que piden</h2>
                    <p className="text-sm text-muted-foreground">Tocá «Ya lo sumé» para sacarlo de la lista. Si lo vuelven a pedir, reaparece.</p>
                </div>
                {data.requests.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No hay pedidos pendientes.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {data.requests.map((r) => (
                            <li key={r.key} className="flex items-center gap-3 py-3">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary tabular-nums">
                                    {r.count}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">{r.text}</p>
                                    <p className="truncate text-xs text-muted-foreground">{r.devices.join(" · ")}</p>
                                </div>
                                <HandledButton requestKey={r.key} />
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            <Card className="gap-3 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">Comentarios</h2>
                    <div className="flex gap-2">
                        {chip("Todos", !low, href({ deviceId }))}
                        {chip("3 estrellas o menos", Boolean(low), href({ deviceId, low: "1" }))}
                    </div>
                </div>
                {comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Todavía no hay opiniones para mostrar.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {comments.map((c) => (
                            <li key={c.id} className="space-y-1 py-3 text-sm">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Stars rating={c.rating} />
                                    <span className="text-xs text-muted-foreground">
                                        {c.device ?? "Máquina"} · {formatDate(c.createdAt)}
                                    </span>
                                </div>
                                {!c.foundAll && <p className={cn(!c.missing && "text-muted-foreground")}>Faltó: {c.missing ?? "no aclaró qué"}</p>}
                                {c.wish && <p>Le gustaría: {c.wish}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}
