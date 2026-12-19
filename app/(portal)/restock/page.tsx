import Link from "next/link";
import { ExternalLink, MapPin, Package, PackageCheck, PackageX, Route } from "lucide-react";

import { LazyMap } from "@/components/map/lazy-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TONES } from "@/lib/semantic-colors";
import { getRestockPlan, type RestockStop } from "@/services/portalService";

import { EmptyState } from "../components/layout/empty-state";
import { PageHeader } from "../components/layout/page-header";

// Google Maps admite destino + 9 paradas intermedias en un enlace
const MAPS_STOPS = 10;

const hasPlace = (s: RestockStop) => s.latitude != null && s.longitude != null;

/** Sale desde donde estás y pasa por las paradas en orden. */
const mapsUrl = (stops: RestockStop[]) => {
    const points = stops.slice(0, MAPS_STOPS).map((s) => `${s.latitude},${s.longitude}`);
    const query = new URLSearchParams({ api: "1", destination: points[points.length - 1] });
    if (points.length > 1) query.set("waypoints", points.slice(0, -1).join("|"));
    return `https://www.google.com/maps/dir/?${query}`;
};

/** Total por producto, para saber qué subir al vehículo. */
const toLoad = (stops: RestockStop[]) => {
    const totals = new Map<string, { name: string; units: number }>();
    for (const item of stops.flatMap((s) => s.items)) {
        if (!item.load) continue;
        const total = totals.get(item.productId) ?? { name: item.name, units: 0 };
        total.units += item.load;
        totals.set(item.productId, total);
    }
    return [...totals.values()].sort((a, b) => b.units - a.units);
};

export default async function Page() {
    const { data } = await getRestockPlan();
    const { stops, tracked } = data;
    const mapped = stops.filter(hasPlace);
    const load = toLoad(stops);
    const units = load.reduce((sum, p) => sum + p.units, 0);
    const missingIdeal = stops.some((s) => s.items.some((i) => i.load === null));

    const summary = [
        { label: "Paradas", value: stops.length, icon: MapPin },
        { label: "Unidades a cargar", value: units, icon: Package },
        { label: "Productos agotados", value: stops.reduce((sum, s) => sum + s.soldOut, 0), icon: PackageX },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Route}
                title="Ruta de reposición"
                description="Las máquinas que hay que reponer y qué llevar a cada una."
                action={
                    mapped.length > 0 && (
                        <Button nativeButton={false} render={<a href={mapsUrl(mapped)} target="_blank" rel="noreferrer" />}>
                            <ExternalLink />
                            Abrir en Google Maps
                        </Button>
                    )
                }
            />

            {stops.length === 0 ? (
                <EmptyState
                    icon={PackageCheck}
                    tone={tracked ? "success" : "info"}
                    title={tracked ? "No hay nada para reponer" : "Todavía no hay stock cargado"}
                    description={
                        tracked
                            ? "Ningún producto llegó al mínimo en tus máquinas."
                            : "La ruta se arma cuando un repositor anota lo que cargó o cuando lo ajustás desde una máquina."
                    }
                />
            ) : (
                <>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {summary.map(({ label, value, icon: Icon }) => (
                            <Card key={label} className="flex-row items-center gap-3 p-4">
                                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    <Icon className="size-5" />
                                </span>
                                <div>
                                    <p className="text-xs text-muted-foreground">{label}</p>
                                    <p className="text-2xl font-bold tracking-tight tabular-nums">{value}</p>
                                </div>
                            </Card>
                        ))}
                    </div>

                    {missingIdeal && (
                        <Card className={`${TONES.info.box} p-3 text-sm`}>
                            Hay productos sin cantidad ideal, así que no sabemos cuánto llevar. Definila en cada máquina, en Stock → Ajustar.
                        </Card>
                    )}
                    {mapped.length > MAPS_STOPS && (
                        <p className="text-xs text-muted-foreground">Google Maps abre las primeras {MAPS_STOPS} paradas.</p>
                    )}

                    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
                        <div className="space-y-4">
                            {mapped.length > 0 && (
                                <LazyMap
                                    route
                                    className="h-[60vh] min-h-96"
                                    points={mapped.map((s) => ({
                                        id: s.id,
                                        latitude: s.latitude!,
                                        longitude: s.longitude!,
                                        tone: s.soldOut > 0 ? "danger" : "warning",
                                        title: s.name,
                                        subtitle: s.description ?? undefined,
                                        label: String(stops.indexOf(s) + 1),
                                        href: `/vendings/${s.id}`,
                                    }))}
                                />
                            )}
                            {load.length > 0 && (
                                <Card className="gap-3 p-4">
                                    <h2 className="text-sm font-semibold">Para subir al vehículo</h2>
                                    <ul className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                                        {load.map((p) => (
                                            <li key={p.name} className="flex justify-between gap-3">
                                                <span className="truncate text-muted-foreground">{p.name}</span>
                                                <span className="font-medium tabular-nums">{p.units} u.</span>
                                            </li>
                                        ))}
                                    </ul>
                                </Card>
                            )}
                        </div>

                        <ol className="space-y-3">
                            {stops.map((stop, i) => (
                                <li key={stop.id}>
                                    <Card className="gap-3 p-4">
                                        <div className="flex items-start gap-3">
                                            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                                                {i + 1}
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <Link href={`/vendings/${stop.id}`} className="block truncate text-sm font-semibold">
                                                    {stop.name}
                                                </Link>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {hasPlace(stop) ? stop.description : "Sin ubicación en el mapa"}
                                                </p>
                                            </div>
                                            <Badge variant="outline" className={TONES[stop.soldOut > 0 ? "danger" : "warning"].badge}>
                                                {stop.soldOut > 0 ? "Urgente" : "Stock bajo"}
                                            </Badge>
                                        </div>
                                        <Button variant="outline" size="sm" nativeButton={false} render={<Link href={`/stock/${stop.id}`} />}>
                                            Reponer esta máquina
                                        </Button>
                                        <ul className="space-y-1 border-t pt-2 text-sm">
                                            {stop.items.map((item) => (
                                                <li key={item.productId} className="flex justify-between gap-3">
                                                    <span className="min-w-0 truncate text-muted-foreground">
                                                        {item.name}
                                                        <span className={item.quantity === 0 ? TONES.danger.text : item.low ? TONES.warning.text : undefined}>
                                                            {item.quantity === 0 ? " · agotado" : ` · quedan ${item.quantity}`}
                                                        </span>
                                                    </span>
                                                    <span className="shrink-0 font-medium tabular-nums">
                                                        {item.load === null ? "—" : `llevar ${item.load}`}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </Card>
                                </li>
                            ))}
                        </ol>
                    </div>
                </>
            )}
        </div>
    );
}
