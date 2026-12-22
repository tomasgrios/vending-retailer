import Link from "next/link";
import { MapPinned, Route } from "lucide-react";

import { LazyMap } from "@/components/map/lazy-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { DEVICE_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { getDevices, getProfile } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";

export default async function Page() {
    const [devices, profile] = await Promise.all([getDevices(), getProfile()]);
    const points = devices.data.flatMap((d) =>
        d.latitude != null && d.longitude != null
            ? [
                  {
                      id: d.id,
                      latitude: d.latitude,
                      longitude: d.longitude,
                      tone: DEVICE_STATUS_META[d.status].tone,
                      title: d.name,
                      subtitle: DEVICE_STATUS_META[d.status].label,
                      href: `/vendings/${d.id}`,
                  },
              ]
            : [],
    );
    const missing = devices.data.length - points.length;

    return (
        <div className="space-y-6">
            <PageHeader
                icon={MapPinned}
                title="Mapa de máquinas"
                description="Dónde están y cómo están ahora."
                action={
                    <Button nativeButton={false} render={<Link href="/restock" />}>
                        <Route />
                        Ruta de reposición
                    </Button>
                }
            />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div>
                    <LazyMap points={points} className="h-[60vh] min-h-96" />
                    {missing > 0 && (
                        <p className="mt-2 text-xs text-muted-foreground">
                            {missing === 1
                                ? "1 máquina sin ubicación."
                                : `${missing} máquinas sin ubicación.`}
                        </p>
                    )}
                </div>
                <ul className="space-y-2 lg:max-h-[60vh] lg:overflow-y-auto">
                    {devices.data.map((d) => (
                        <li key={d.id}>
                            <Link href={`/vendings/${d.id}`}>
                                <Card className="gap-2 p-3 transition-colors hover:border-primary/40">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="truncate text-sm font-semibold">{d.name}</p>
                                        <Badge variant="outline" className={TONES[DEVICE_STATUS_META[d.status].tone].badge}>
                                            {DEVICE_STATUS_META[d.status].label}
                                        </Badge>
                                    </div>
                                    {d.address && <p className="truncate text-xs text-muted-foreground">{d.address}</p>}
                                    {d.latitude == null && (
                                        <Badge variant="outline" className={`w-fit ${TONES.warning.badge}`}>
                                            Sin ubicar: tocá para ubicarla
                                        </Badge>
                                    )}
                                    <p className="text-xs text-muted-foreground">
                                        {formatCurrency(d.sales30d, profile.data.currency)} en los últimos 30 días
                                    </p>
                                </Card>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
