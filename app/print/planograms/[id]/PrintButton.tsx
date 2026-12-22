"use client";

import { useEffect } from "react";
import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Abre el diálogo de impresión al cargar y deja el botón por si se cierra. */
export function PrintButton({ auto = false }: { auto?: boolean }) {
    useEffect(() => {
        if (!auto) return;
        const timer = setTimeout(() => window.print(), 400);
        return () => clearTimeout(timer);
    }, [auto]);

    return (
        <Button type="button" onClick={() => window.print()}>
            <Printer />
            Imprimir
        </Button>
    );
}
