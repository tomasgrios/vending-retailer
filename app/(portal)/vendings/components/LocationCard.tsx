"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";

import { reverseAddress, searchAddress, updateDevice } from "@/app/actions/portalActions";
import { LazyLocationPicker } from "@/components/map/lazy-location-picker";
import type { Location } from "@/components/map/location-picker";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";

/* Dónde está la máquina: aparece en tu mapa y en la ruta de reposición. */
export function LocationCard({ deviceId, initial }: { deviceId: string; initial: Location }) {
    const router = useRouter();
    const [location, setLocation] = useState<Location>(initial);
    const [saved, setSaved] = useState<Location>(initial);
    const [pending, startTransition] = useTransition();
    const dirty = location.latitude !== saved.latitude || location.longitude !== saved.longitude || location.address.trim() !== saved.address;

    const save = () =>
        startTransition(async () => {
            const result = await updateDevice(deviceId, {
                latitude: location.latitude,
                longitude: location.longitude,
                address: location.address.trim(),
            });
            if (!result.success) {
                toast.add({ title: "No se pudo guardar la ubicación", description: result.error, type: "error" });
                return;
            }
            setSaved({ ...location, address: location.address.trim() });
            toast.add({ title: "Ubicación guardada", type: "success" });
            router.refresh();
        });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MapPin className="size-4 text-primary" />
                    Ubicación
                </CardTitle>
                <CardDescription>Escribí la dirección o tocá el mapa. Podés arrastrar el pin para afinarlo.</CardDescription>
                <CardAction>
                    <Button size="sm" disabled={pending || !dirty} onClick={save}>
                        {pending ? "Guardando..." : "Guardar"}
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent>
                <LazyLocationPicker value={location} onChange={setLocation} search={searchAddress} reverse={reverseAddress} />
            </CardContent>
        </Card>
    );
}
