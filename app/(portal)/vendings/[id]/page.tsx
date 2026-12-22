import Link from "next/link";
import { ArrowLeft, Clock, CircleDollarSign, LayoutGrid, PackagePlus, ShoppingCart } from "lucide-react";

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
import { formatCurrency, formatDate } from "@/lib/format";
import { DEVICE_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { timeAgo } from "@/lib/time";
import { orNotFound } from "@/services/apiClient";
import {
    getDevice,
    getPlanograms,
    getProfile,
    getRefillImage,
    getStock,
} from "@/services/portalService";

import { CatalogGrid } from "../../components/catalog/CatalogGrid";
import { SalesTable } from "../../components/sales/SalesTable";
import { DeviceEdit } from "../components/DeviceEdit";
import { LocationCard } from "../components/LocationCard";
import { QrCodeRow } from "../components/QrCodeRow";
import { RefillImageCard } from "../components/RefillImageCard";
import { StockCard } from "../components/StockCard";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [device, profile, planograms, refill, stock] = await Promise.all([
        orNotFound(getDevice(id)),
        getProfile(),
        getPlanograms(),
        orNotFound(getRefillImage(id)),
        orNotFound(getStock(id)),
    ]);
    const d = device.data;
    const currency = profile.data.currency;
    const meta = DEVICE_STATUS_META[d.status];

    const stats = [
        { label: "Ventas (30 días)", value: formatCurrency(d.sales30d, currency), icon: CircleDollarSign },
        { label: "Operaciones (30 días)", value: d.transactions30d.toLocaleString("es-AR"), icon: ShoppingCart },
        { label: "Productos", value: String(d.planogram?.items.length ?? 0), icon: LayoutGrid },
        { label: "Última conexión", value: timeAgo(d.lastHeartbeat), icon: Clock },
    ];

    return (
        <div className="mb-4 space-y-6">
            <div className="space-y-3">
                <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={
                        <Link href="/vendings">
                            <ArrowLeft />
                            Vendings
                        </Link>
                    }
                />
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight">{d.name}</h1>
                            <Badge variant="outline" className={TONES[meta.tone].badge}>
                                <span className={`size-1.5 rounded-full ${TONES[meta.tone].dot}`} />
                                {meta.label}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {d.description ?? "Sin descripción"} · Alta el {formatDate(d.registeredAt)}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                    <Button nativeButton={false} render={<Link href={`/stock/${d.id}`} />}>
                        <PackagePlus />
                        Reponer
                    </Button>
                    <DeviceEdit
                        device={{
                            id: d.id,
                            name: d.name,
                            description: d.description,
                            planogramId: d.planogram?.id ?? null,
                        }}
                        planograms={planograms.data.map((p) => ({ id: p.id, name: p.name }))}
                    />
                    </div>
                </div>
            </div>

            <QrCodeRow code={d.qrCode} className="w-fit rounded-xl border bg-card" />

            {/* La foto de la máquina al lado de sus números */}
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
                <RefillImageCard deviceId={d.id} image={refill.data} />

                <div className="min-w-0 space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        {stats.map(({ label, value, icon: Icon }) => (
                            <Card key={label} className="gap-2 rounded-2xl p-4 sm:p-5">
                                <div className="flex items-center gap-3">
                                    <span className="flex shrink-0 rounded-xl bg-primary/10 p-2 text-primary">
                                        <Icon className="size-4" />
                                    </span>
                                    <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
                                </div>
                                <p className="text-xl font-bold tracking-tight break-words tabular-nums sm:text-2xl">
                                    {value}
                                </p>
                            </Card>
                        ))}
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Qué hay adentro</CardTitle>
                            <CardDescription>
                                {d.planogram
                                    ? `Planograma activo: ${d.planogram.name}`
                                    : "Sin planograma asignado."}
                            </CardDescription>
                            {d.planogram && (
                                <CardAction>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        nativeButton={false}
                                        render={<Link href={`/planograms/${d.planogram.id}`}>Ver planograma</Link>}
                                    />
                                </CardAction>
                            )}
                        </CardHeader>
                        <CardContent>
                            {d.planogram ? (
                                <CatalogGrid items={d.planogram.items} currency={currency} />
                            ) : (
                                <div className="flex h-28 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                                    Sin planograma asignado.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <LocationCard deviceId={d.id} initial={{ latitude: d.latitude, longitude: d.longitude, address: d.address ?? "" }} />

            {stock.data.length > 0 && <StockCard deviceId={d.id} items={stock.data} />}

            <Card>
                <CardHeader>
                    <CardTitle>Ventas recientes</CardTitle>
                    <CardDescription>Las últimas operaciones de este vending</CardDescription>
                    <CardAction>
                        <Button
                            variant="outline"
                            size="sm"
                            nativeButton={false}
                            render={<Link href={`/sales?deviceId=${d.id}`}>Ver todas</Link>}
                        />
                    </CardAction>
                </CardHeader>
                <CardContent>
                    <SalesTable rows={d.recent} currency={currency} showDevice={false} />
                </CardContent>
            </Card>
        </div>
    );
}
