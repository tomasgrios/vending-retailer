"use client";

import "maplibre-gl/dist/maplibre-gl.css";

import { useEffect, useRef } from "react";
import { LngLatBounds, Map, Marker, NavigationControl, Popup, setWorkerUrl } from "maplibre-gl";
import { useTheme } from "next-themes";

import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

// MapLibre corre en un worker aparte, servido desde public/ (ver scripts/copy-maplibre.mjs)
setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");

// Mapas vectoriales de OpenFreeMap: gratis y sin API key
const STYLES = {
    light: "https://tiles.openfreemap.org/styles/positron",
    dark: "https://tiles.openfreemap.org/styles/dark",
};
// El motor del mapa no entiende variables CSS en oklch: violeta de la marca en hex
const ROUTE_COLOR = "#7d72f9";

export interface MapPoint {
    id: string;
    latitude: number;
    longitude: number;
    tone: Tone;
    title: string;
    subtitle?: string;
    href?: string;
    /** Texto dentro del pin (ej. el número de parada) */
    label?: string;
}

function popupContent(point: MapPoint) {
    // Con textContent: los nombres de las máquinas no se interpretan como HTML
    const box = document.createElement("div");
    box.className = "min-w-40 space-y-0.5 text-sm";
    const title = document.createElement(point.href ? "a" : "p");
    title.className = "block font-semibold";
    title.textContent = point.title;
    if (point.href) title.setAttribute("href", point.href);
    box.appendChild(title);
    if (point.subtitle) {
        const subtitle = document.createElement("p");
        subtitle.className = "text-xs text-muted-foreground";
        subtitle.textContent = point.subtitle;
        box.appendChild(subtitle);
    }
    return box;
}

export function BaseMap({
    points,
    route = false,
    className,
}: {
    points: MapPoint[];
    /** Une los puntos en el orden recibido */
    route?: boolean;
    className?: string;
}) {
    const container = useRef<HTMLDivElement>(null);
    const { resolvedTheme } = useTheme();
    const key = JSON.stringify(points);

    useEffect(() => {
        if (!container.current) return;
        const list: MapPoint[] = JSON.parse(key);

        const map = new Map({
            container: container.current,
            style: resolvedTheme === "dark" ? STYLES.dark : STYLES.light,
            center: [-58.42, -34.6],
            zoom: 11,
        });
        map.addControl(new NavigationControl({ showCompass: false }), "top-right");

        const bounds = new LngLatBounds();
        for (const point of list) {
            const pin = document.createElement("span");
            pin.className = cn(
                "flex cursor-pointer items-center justify-center rounded-full border-2 border-background font-bold text-primary-foreground shadow-md",
                point.label ? "size-7 bg-primary text-xs" : cn("size-5", TONES[point.tone].dot),
            );
            pin.textContent = point.label ?? "";
            new Marker({ element: pin })
                .setLngLat([point.longitude, point.latitude])
                .setPopup(new Popup({ offset: 16 }).setDOMContent(popupContent(point)))
                .addTo(map);
            bounds.extend([point.longitude, point.latitude]);
        }
        if (list.length > 0) map.fitBounds(bounds, { padding: 56, maxZoom: 14, animate: false });

        if (route && list.length > 1) {
            map.on("load", () => {
                map.addSource("route", {
                    type: "geojson",
                    data: {
                        type: "Feature",
                        properties: {},
                        geometry: { type: "LineString", coordinates: list.map((p) => [p.longitude, p.latitude]) },
                    },
                });
                map.addLayer({
                    id: "route",
                    type: "line",
                    source: "route",
                    layout: { "line-cap": "round", "line-join": "round" },
                    paint: { "line-color": ROUTE_COLOR, "line-width": 4, "line-dasharray": [1.5, 1.5] },
                });
            });
        }

        return () => map.remove();
    }, [key, route, resolvedTheme]);

    return (
        <div
            className={cn(
                "relative isolate overflow-hidden rounded-2xl border",
                "[&_.maplibregl-popup-content]:rounded-xl [&_.maplibregl-popup-content]:bg-card [&_.maplibregl-popup-content]:text-card-foreground",
                "[&_.maplibregl-popup-tip]:border-t-card [&_.maplibregl-popup-tip]:border-b-card",
                className,
            )}
        >
            <div ref={container} className="size-full" />
        </div>
    );
}
