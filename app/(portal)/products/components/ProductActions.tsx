"use client";

import { useState } from "react";
import { ChevronDown, Pencil, PenLine, Plus, ScanBarcode } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PortalProduct } from "@/services/portalService";

import { ProductFormDialog } from "./ProductFormDialog";

/** "Nuevo producto" con un desplegable al lado: cargar a mano o escanear el código de barras. */
export function ProductCreate() {
    const [mode, setMode] = useState<"manual" | "scan" | null>(null);

    return (
        <>
            <div className="flex">
                <Button className="flex-1 rounded-r-none" onClick={() => setMode("manual")}>
                    <Plus />
                    Nuevo producto
                </Button>
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                aria-label="Más formas de agregar"
                                className="w-10! rounded-l-none border-l border-primary-foreground/25 px-0"
                            />
                        }
                    >
                        <ChevronDown />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="min-w-56">
                        <DropdownMenuItem onClick={() => setMode("scan")}>
                            <ScanBarcode />
                            Escanear código de barras
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setMode("manual")}>
                            <PenLine />
                            Cargar a mano
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {mode && (
                <ProductFormDialog
                    open
                    startScanning={mode === "scan"}
                    onOpenChange={(open) => !open && setMode(null)}
                />
            )}
        </>
    );
}

/** Lápiz de cada fila: abre el diálogo para editar ese producto. */
export function ProductEditButton({ product }: { product: PortalProduct }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Editar ${product.name}`}
                onClick={() => setOpen(true)}
            >
                <Pencil />
            </Button>
            {open && <ProductFormDialog product={product} open={open} onOpenChange={setOpen} />}
        </>
    );
}
