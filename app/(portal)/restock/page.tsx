import { Clock, ExternalLink, MapPin, Package, Route } from "lucide-react";

import { LazyMap } from "@/components/map/lazy-map";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

import { PageHeader } from "../components/layout/page-header";

// TODO: conectar endpoint. Recorrido de EJEMPLO, con datos fijos, para definir cómo se va a ver.
const STOPS: {
    id: string;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    arrival: string;
    priority: { label: string; tone: Tone };
    items: { name: string; units: number }[];
}[] = [
    {
        id: "1",
        name: "Hall central Retiro",
        address: "Av. Ramos Mejía 1358",
        latitude: -34.5911,
        longitude: -58.3743,
        arrival: "09:00",
        priority: { label: "Urgente", tone: "danger" },
        items: [
            { name: "Coca-Cola 500ml", units: 12 },
            { name: "Agua mineral 500ml", units: 10 },
            { name: "Alfajor", units: 8 },
        ],
    },
    {
        id: "2",
        name: "Facultad de Medicina",
        address: "Paraguay 2155",
        latitude: -34.5987,
        longitude: -58.398,
        arrival: "09:35",
        priority: { label: "Stock bajo", tone: "warning" },
        items: [
            { name: "Agua mineral 500ml", units: 14 },
            { name: "Barra de cereal", units: 9 },
        ],
    },
    {
        id: "3",
        name: "Gimnasio Palermo",
        address: "Av. Santa Fe 3951",
        latitude: -34.5862,
        longitude: -58.4173,
        arrival: "10:10",
        priority: { label: "Stock bajo", tone: "warning" },
        items: [
            { name: "Bebida isotónica", units: 11 },
            { name: "Yogur bebible", units: 6 },
        ],
    },
    {
        id: "4",
        name: "Oficinas Belgrano",
        address: "Av. Cabildo 2040",
        latitude: -34.5621,
        longitude: -58.4562,
        arrival: "10:55",
        priority: { label: "De paso", tone: "info" },
        items: [{ name: "Sándwich", units: 5 }],
    },
];

const units = (items: { units: number }[]) => items.reduce((sum, i) => sum + i.units, 0);

const mapsUrl = () => {
    const point = (s: (typeof STOPS)[number]) => `${s.latitude},${s.longitude}`;
    const query = new URLSearchParams({
        api: "1",
        origin: point(STOPS[0]),
        destination: point(STOPS[STOPS.length - 1]),
        waypoints: STOPS.slice(1, -1).map(point).join("|"),
    });
    return `https://www.google.com/maps/dir/?${query}`;
};

export default function Page() {
    const summary = [
        { label: "Paradas", value: String(STOPS.length), icon: MapPin },
        { label: "Unidades a cargar", value: String(STOPS.reduce((sum, s) => sum + units(s.items), 0)), icon: Package },
        { label: "Duración estimada", value: "2 h 15 min", icon: Clock },
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Route}
                title="Ruta de reposición"
                description="Planificá el recorrido para reponer tus máquinas."
                action={
                    <Button nativeButton={false} render={<a href={mapsUrl()} target="_blank" rel="noreferrer" />}>
                        <ExternalLink />
                        Abrir en Google Maps
                    </Button>
                }
            />

            <Card className={cn(TONES.info.box, "p-3 text-sm")}>
                Vista de ejemplo: las paradas y cantidades son ficticias. Todavía no usa tus máquinas ni tu stock.
            </Card>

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

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
                <LazyMap
                    route
                    className="h-[60vh] min-h-96"
                    points={STOPS.map((s, i) => ({
                        id: s.id,
                        latitude: s.latitude,
                        longitude: s.longitude,
                        tone: s.priority.tone,
                        title: s.name,
                        subtitle: s.address,
                        label: String(i + 1),
                    }))}
                />
                <ol className="space-y-3">
                    {STOPS.map((stop, i) => (
                        <li key={stop.id}>
                            <Card className="gap-3 p-4">
                                <div className="flex items-start gap-3">
                                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                                        {i + 1}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">{stop.name}</p>
                                        <p className="truncate text-xs text-muted-foreground">
                                            {stop.arrival} · {stop.address}
                                        </p>
                                    </div>
                                    <Badge variant="outline" className={TONES[stop.priority.tone].badge}>
                                        {stop.priority.label}
                                    </Badge>
                                </div>
                                <ul className="space-y-1 border-t pt-2 text-sm">
                                    {stop.items.map((item) => (
                                        <li key={item.name} className="flex justify-between gap-3">
                                            <span className="text-muted-foreground">{item.name}</span>
                                            <span className="font-medium tabular-nums">{item.units} u.</span>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}
