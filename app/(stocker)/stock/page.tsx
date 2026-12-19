import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";

import { LazyMap } from "@/components/map/lazy-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { getStockHome } from "@/services/stockerService";

export default async function Page() {
    const { data } = await getStockHome();
    const placed = data.devices.filter((d) => d.latitude != null && d.longitude != null);
    const point = (d: (typeof placed)[number]) => `${d.latitude},${d.longitude}`;
    // Recorrido por todas las ubicadas, en el orden de la lista
    const route = new URLSearchParams({ api: "1" });
    if (placed.length > 0) route.set("destination", point(placed[placed.length - 1]));
    if (placed.length > 1) route.set("waypoints", placed.slice(0, -1).map(point).join("|"));

    return (
        <>
            <h1 className="text-2xl font-semibold tracking-tight">Tus máquinas</h1>
            {data.devices.length === 0 && (
                <Card className="p-6 text-center text-sm text-muted-foreground">Todavía no tenés máquinas para reponer.</Card>
            )}
            {placed.length > 0 && (
                <>
                    <LazyMap
                        className="h-64"
                        points={placed.map((d) => ({
                            id: d.id,
                            latitude: d.latitude!,
                            longitude: d.longitude!,
                            tone: d.online ? "success" : "danger",
                            title: d.name,
                            href: `/stock/${d.id}`,
                        }))}
                    />
                    <Button
                        variant="outline"
                        className="w-full"
                        nativeButton={false}
                        render={<a href={`https://www.google.com/maps/dir/?${route}`} target="_blank" rel="noreferrer" />}
                    >
                        <ExternalLink />
                        Abrir recorrido en Google Maps
                    </Button>
                </>
            )}
            <ul className="space-y-2">
                {data.devices.map((d) => (
                    <li key={d.id}>
                        <Link href={`/stock/${d.id}`}>
                            <Card className="flex-row items-center gap-3 p-4">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold">{d.name}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {d.lastVisitAt ? `Repuesta el ${formatDate(d.lastVisitAt)}` : "Sin visitas registradas"}
                                    </p>
                                </div>
                                {d.lowStock > 0 && (
                                    <Badge variant="outline" className={TONES.warning.badge}>
                                        {d.lowStock} para reponer
                                    </Badge>
                                )}
                                <Badge variant="outline" className={TONES[d.online ? "success" : "danger"].badge}>
                                    {d.online ? "En línea" : "Sin conexión"}
                                </Badge>
                                <ChevronRight className="size-4 text-muted-foreground" />
                            </Card>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}
