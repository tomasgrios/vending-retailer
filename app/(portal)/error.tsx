"use client";

import { TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Falla al cargar una pantalla (por ejemplo, el backend no responde). */
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
    return (
        <div className="flex flex-col items-center gap-4 py-24 text-center">
            <TriangleAlert className="size-10 text-muted-foreground" />
            <div className="space-y-1">
                <h2 className="text-lg font-semibold">No pudimos cargar esta pantalla</h2>
                <p className="max-w-md text-sm text-muted-foreground">
                    {error.message || "Probá de nuevo en unos segundos."}
                </p>
            </div>
            <Button variant="outline" onClick={reset}>
                Reintentar
            </Button>
        </div>
    );
}
