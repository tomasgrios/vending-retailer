"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { createPlanogram } from "@/app/actions/portalActions";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

function CreateForm({ onOpenChange }: { onOpenChange: (open: boolean) => void }) {
    const router = useRouter();
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (loading || !name.trim()) return;

        setLoading(true);
        const result = await createPlanogram({
            name: name.trim(),
            description: description.trim() || undefined,
        });
        setLoading(false);

        if (!result.success) {
            toast.add({ title: "No se pudo crear el planograma", description: result.error, type: "error" });
            return;
        }

        toast.add({
            title: "Planograma creado",
            description: "Ahora elegí los productos y sus precios.",
            type: "success",
        });
        onOpenChange(false);
        // Lleva directo al constructor para cargar los productos
        router.push(`/planograms/${result.data.id}/edit`);
    }

    return (
        <form onSubmit={handleSubmit}>
            <DialogHeader>
                <DialogTitle>Nuevo planograma</DialogTitle>
                <DialogDescription>
                    Un planograma define qué productos vende un vending y a qué precio.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="planogram-name">Nombre</Label>
                    <Input
                        id="planogram-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej: Planograma Verano"
                        required
                        autoFocus
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="planogram-description">Descripción</Label>
                    <Textarea
                        id="planogram-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Opcional"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={loading || !name.trim()}>
                    {loading ? "Creando..." : "Crear y agregar productos"}
                </Button>
            </DialogFooter>
        </form>
    );
}

/** Botón "Nuevo planograma" con su diálogo. */
export function PlanogramCreate() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button onClick={() => setOpen(true)}>
                <Plus />
                Nuevo planograma
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    {open && <CreateForm onOpenChange={setOpen} />}
                </DialogContent>
            </Dialog>
        </>
    );
}
