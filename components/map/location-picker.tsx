"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef, useState, useTransition } from "react";
import { Map as GlMap, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import { useTheme } from "next-themes";
import { LocateFixed, MapPinOff, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";

// MapLibre corre en un worker aparte, servido desde public/ (ver scripts/copy-maplibre.mjs)
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

// Mapas vectoriales de OpenFreeMap: gratis y sin API key
const STYLES = {
    light: "https://tiles.openfreemap.org/styles/positron",
    dark: "https://tiles.openfreemap.org/styles/dark",
};
// Sin ubicación se muestra el país; con una se acerca a nivel de calle
const COUNTRY_VIEW = { center: [-63.6, -38.4] as [number, number], zoom: 3.4 };

export interface Place {
    label: string;
    latitude: number;
    longitude: number;
}

export interface Location {
    latitude: number | null;
    longitude: number | null;
    address: string;
}

type Found = { success: true; results: Place[] } | { success: false; error: string };
type Reversed = { success: true; address: string } | { success: false; error: string };

/*
Ubicar una máquina: se escribe la dirección y se elige un resultado, o se toca el mapa; el pin se puede
arrastrar para afinar. La búsqueda y la dirección inversa pasan por el server (límite de uso del servicio gratuito).
*/
export function LocationPicker({
    value,
    onChange,
    search,
    reverse,
}: {
    value: Location;
    onChange: (next: Location) => void;
    search: (text: string) => Promise<Found>;
    reverse: (latitude: number, longitude: number) => Promise<Reversed>;
}) {
    const container = useRef<HTMLDivElement>(null);
    const map = useRef<GlMap | null>(null);
    const marker = useRef<Marker | null>(null);
    const { resolvedTheme } = useTheme();
    const [results, setResults] = useState<Place[] | null>(null);
    const [pending, startTransition] = useTransition();

    // Lo último recibido, para los eventos del mapa (que se registran una sola vez)
    const latest = useRef({ value, onChange, reverse });
    useEffect(() => {
        latest.current = { value, onChange, reverse };
    });
    // Si el texto lo completó el buscador se actualiza solo al mover el pin; si lo escribió una persona, no
    const autoAddress = useRef(!value.address);

    const pick = async (latitude: number, longitude: number, label?: string) => {
        const current = latest.current;
        current.onChange({ latitude, longitude, address: label ?? current.value.address });
        if (label !== undefined) {
            autoAddress.current = true;
            return;
        }
        if (current.value.address && !autoAddress.current) return;
        const found = await current.reverse(latitude, longitude);
        if (found.success && found.address) {
            autoAddress.current = true;
            latest.current.onChange({ latitude, longitude, address: found.address });
        }
    };
    const pickRef = useRef(pick);
    useEffect(() => {
        pickRef.current = pick;
    });

    // El mapa se crea una sola vez
    useEffect(() => {
        if (!container.current) return;
        const start = latest.current.value;
        const placed = start.latitude != null && start.longitude != null;
        const instance = new GlMap({
            container: container.current,
            style: resolvedTheme === "dark" ? STYLES.dark : STYLES.light,
            center: placed ? [start.longitude!, start.latitude!] : COUNTRY_VIEW.center,
            zoom: placed ? 16 : COUNTRY_VIEW.zoom,
            attributionControl: { compact: true },
        });
        instance.addControl(new NavigationControl({ showCompass: false }), "top-right");
        instance.on("click", (e) => void pickRef.current(e.lngLat.lat, e.lngLat.lng));
        map.current = instance;
        return () => {
            marker.current?.remove();
            marker.current = null;
            instance.remove();
            map.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- se crea una vez; el tema se aplica abajo
    }, []);

    useEffect(() => {
        map.current?.setStyle(resolvedTheme === "dark" ? STYLES.dark : STYLES.light);
    }, [resolvedTheme]);

    // El pin sigue al valor, venga de un clic, del buscador o del campo de al lado
    useEffect(() => {
        const instance = map.current;
        if (!instance) return;
        if (value.latitude == null || value.longitude == null) {
            marker.current?.remove();
            marker.current = null;
            return;
        }
        const at: [number, number] = [value.longitude, value.latitude];
        if (!marker.current) {
            const pin = document.createElement("span");
            pin.className = "block size-5 cursor-grab rounded-full border-2 border-background bg-primary shadow-lg ring-4 ring-primary/30";
            marker.current = new Marker({ element: pin, draggable: true }).setLngLat(at).addTo(instance);
            marker.current.on("dragend", () => {
                const { lat, lng } = marker.current!.getLngLat();
                void pickRef.current(lat, lng);
            });
        } else {
            marker.current.setLngLat(at);
        }
        if (!instance.getBounds().contains(at)) instance.easeTo({ center: at, zoom: Math.max(instance.getZoom(), 15) });
    }, [value.latitude, value.longitude]);

    const runSearch = () =>
        startTransition(async () => {
            const found = await search(value.address);
            if (!found.success) {
                toast.add({ title: "No se pudo buscar la dirección", description: found.error, type: "error" });
                return;
            }
            setResults(found.results);
        });

    const choose = (place: Place) => {
        setResults(null);
        // El pin va a donde dice el resultado; el texto queda con las primeras partes de la dirección
        void pick(place.latitude, place.longitude, place.label.split(",").slice(0, 4).join(",").trim());
        map.current?.flyTo({ center: [place.longitude, place.latitude], zoom: 17 });
    };

    const useMyLocation = () => {
        if (!navigator.geolocation) return toast.add({ title: "Este dispositivo no permite saber la ubicación", type: "error" });
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                void pick(coords.latitude, coords.longitude);
                map.current?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 17 });
            },
            () => toast.add({ title: "No pudimos obtener tu ubicación. Revisá el permiso del navegador.", type: "error" }),
            { enableHighAccuracy: true, timeout: 10_000 },
        );
    };

    const placed = value.latitude != null && value.longitude != null;

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                <Input
                    value={value.address}
                    maxLength={255}
                    placeholder="Dirección (calle, número, ciudad)"
                    aria-label="Dirección"
                    onChange={(e) => {
                        autoAddress.current = false;
                        setResults(null);
                        onChange({ ...value, address: e.target.value });
                    }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            e.preventDefault();
                            if (value.address.trim().length >= 3) runSearch();
                        }
                    }}
                />
                <Button type="button" variant="outline" disabled={pending || value.address.trim().length < 3} onClick={runSearch}>
                    <Search />
                    Buscar
                </Button>
            </div>

            {results && (
                <ul className="divide-y rounded-lg border text-sm">
                    {results.length === 0 && <li className="p-3 text-muted-foreground">No encontramos esa dirección. Probá con otra o tocá el mapa.</li>}
                    {results.map((place) => (
                        <li key={`${place.latitude},${place.longitude}`}>
                            <button type="button" className="w-full cursor-pointer px-3 py-2 text-left hover:bg-muted" onClick={() => choose(place)}>
                                {place.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <div ref={container} className="h-72 w-full overflow-hidden rounded-xl border" />

            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{placed ? `${value.latitude!.toFixed(5)}, ${value.longitude!.toFixed(5)}` : "Sin ubicación: tocá el mapa o buscá la dirección."}</span>
                <span className="ml-auto flex gap-1">
                    <Button type="button" variant="ghost" size="sm" onClick={useMyLocation}>
                        <LocateFixed />
                        Usar mi ubicación
                    </Button>
                    {placed && (
                        <Button type="button" variant="ghost" size="sm" onClick={() => onChange({ latitude: null, longitude: null, address: value.address })}>
                            <MapPinOff />
                            Quitar ubicación
                        </Button>
                    )}
                </span>
            </div>
        </div>
    );
}
