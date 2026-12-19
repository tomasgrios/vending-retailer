import { Button } from "@/components/ui/button";
import Link from "next/link";
import { MapPinned, Boxes, ChevronRight, PackagePlus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { DEVICE_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";
import { getDevices, getProfile } from "@/services/portalService";

import { GRID } from "../components/layout/grids";
import { EmptyState } from "../components/layout/empty-state";
import { PageHeader } from "../components/layout/page-header";
import { QrCodeRow } from "./components/QrCodeRow";
import { VendingPlaceholder } from "./components/VendingPlaceholder";

export default async function Page() {
    const [devices, profile] = await Promise.all([getDevices(), getProfile()]);
    const currency = profile.data.currency;
    const online = devices.data.filter((d) => d.status === "online").length;
    const total = devices.data.length;

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeader
                icon={Boxes}
                title="Tus máquinas"
                description={
                    total === 0
                        ? "Acá vas a ver todas tus máquinas expendedoras."
                        : `${total} ${total === 1 ? "máquina" : "máquinas"} · ${online} funcionando ahora`
                }
                action={
                    total > 0 && (
                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <Button nativeButton={false} render={<Link href="/stock" />}>
                                <PackagePlus />
                                Reponer
                            </Button>
                            <Button variant="outline" nativeButton={false} render={<Link href="/map" />}>
                                <MapPinned />
                                Ver mapa
                            </Button>
                            <Button variant="outline" nativeButton={false} render={<Link href="/stockers" />}>
                                Repositores
                            </Button>
                            <Button variant="outline" nativeButton={false} render={<Link href="/feedback" />}>
                                Opiniones
                            </Button>
                        </div>
                    )
                }
            />

            {total === 0 ? (
                <EmptyState
                    icon={Boxes}
                    tone="info"
                    title="Todavía no tenés máquinas"
                    description="Cuando Vending te asigne una máquina, la vas a ver acá con sus ventas y su estado."
                />
            ) : (
                <ul className={GRID.vendings}>
                    {devices.data.map((d) => {
                        const meta = DEVICE_STATUS_META[d.status];
                        const tone = TONES[meta.tone];
                        return (
                            <li key={d.id}>
                                <Card className="h-full gap-0 rounded-2xl p-0 transition-all hover:-translate-y-0.5 hover:shadow-md">
                                    <Link href={`/vendings/${d.id}`} className="group flex flex-1 flex-col">
                                        <div className="relative aspect-4/3 bg-muted">
                                            {d.refillImage ? (
                                                // URL firmada y temporal: next/image no aplica
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={d.refillImage.url}
                                                    alt={`Frente de ${d.name}`}
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center p-4">
                                                    <VendingPlaceholder className="h-full text-muted-foreground" />
                                                </div>
                                            )}
                                            <span className="absolute top-3 right-3 rounded-full bg-card shadow-sm">
                                                <Badge variant="outline" className={tone.badge}>
                                                    <span className={cn("size-1.5 rounded-full", tone.dot)} />
                                                    {meta.label}
                                                </Badge>
                                            </span>
                                        </div>

                                        <div className="flex flex-1 flex-col gap-3 p-4">
                                            <div className="min-w-0">
                                                <p className="truncate font-semibold">{d.name}</p>
                                                {/* Con pocas respuestas no se muestra promedio: una sola mala lo hundiría */}
                                                {d.opinion && (
                                                    <p className="text-xs font-medium text-primary">
                                                        {d.opinion.count < 3
                                                            ? "Pocas opiniones"
                                                            : `★ ${d.opinion.rating.toLocaleString("es-AR", { maximumFractionDigits: 1 })} (${d.opinion.count})`}
                                                    </p>
                                                )}
                                                {d.lowStock > 0 && (
                                                    <Badge variant="outline" className={cn("my-1", TONES.warning.badge)}>
                                                        {d.lowStock} {d.lowStock === 1 ? "producto" : "productos"} con stock bajo
                                                    </Badge>
                                                )}
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {d.refillImage
                                                        ? `Repuesta ${timeAgo(d.refillImage.uploadedAt)}`
                                                        : "Todavía sin foto de reposición"}
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Vendiste (30 días)</p>
                                                    <p className="text-lg font-bold tracking-tight tabular-nums">
                                                        {formatCurrency(d.sales30d, currency)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-muted-foreground">Compras</p>
                                                    <p className="text-lg font-bold tracking-tight tabular-nums">
                                                        {d.transactions30d.toLocaleString("es-AR")}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-auto flex items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                                                <span className="truncate">
                                                    {d.planogram
                                                        ? `${d.productsCount} productos · vista ${timeAgo(d.lastHeartbeat)}`
                                                        : "Sin planograma asignado"}
                                                </span>
                                                <ChevronRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                                            </div>
                                        </div>
                                    </Link>
                                    <QrCodeRow code={d.qrCode} />
                                </Card>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
