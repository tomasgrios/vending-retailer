"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, Pencil } from "lucide-react";

import { updateDevice } from "@/app/actions/portalActions";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const NONE = "none";

interface DeviceEditProps {
    device: { id: string; name: string; description: string | null; planogramId: string | null };
    planograms: { id: string; name: string }[];
}

function EditForm({ device, planograms, onOpenChange }: DeviceEditProps & { onOpenChange: (open: boolean) => void }) {
    const router = useRouter();
    const [name, setName] = useState(device.name);
    const [description, setDescription] = useState(device.description ?? "");
    const [planogramId, setPlanogramId] = useState(device.planogramId ?? NONE);
    const [loading, setLoading] = useState(false);

    const planogramLabel =
        planogramId === NONE
            ? "Sin planograma"
            : (planograms.find((p) => p.id === planogramId)?.name ?? "Planograma");
    const changedPlanogram = planogramId !== (device.planogramId ?? NONE);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (loading || !name.trim()) return;

        setLoading(true);
        const result = await updateDevice(device.id, {
            name: name.trim(),
            description: description.trim(),
            planogramId: planogramId === NONE ? null : planogramId,
        });
        setLoading(false);

        if (!result.success) {
            toast.add({ title: "No se pudo guardar el vending", description: result.error, type: "error" });
            return;
        }

        toast.add({ title: "Vending actualizado", description: `${result.data.name} se guardó correctamente.`, type: "success" });
        onOpenChange(false);
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit}>
            <DialogHeader>
                <DialogTitle>Editar vending</DialogTitle>
                <DialogDescription>
                    Cambiá el nombre, la descripción o qué planograma vende este equipo.
                </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
                <div className="grid gap-1.5">
                    <Label htmlFor="device-name">Nombre</Label>
                    <Input id="device-name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="device-description">Descripción</Label>
                    <Textarea
                        id="device-description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Ej: Heladera del hall de entrada"
                    />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="device-planogram">Planograma</Label>
                    <Select value={planogramId} onValueChange={(v) => setPlanogramId(v ?? NONE)}>
                        <SelectTrigger id="device-planogram" className="w-full">
                            <SelectValue>{planogramLabel}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NONE}>Sin planograma</SelectItem>
                            {planograms.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                    {p.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {changedPlanogram && (
                        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                            <Info className="mt-0.5 size-3.5 shrink-0" />
                            Al guardar, este vending pasa a vender los productos y precios del planograma elegido.
                        </p>
                    )}
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={loading || !name.trim()}>
                    {loading ? "Guardando..." : "Guardar cambios"}
                </Button>
            </DialogFooter>
        </form>
    );
}

/** Botón "Editar" del vending con su diálogo. */
export function DeviceEdit(props: DeviceEditProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button variant="outline" onClick={() => setOpen(true)}>
                <Pencil />
                Editar
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    {open && <EditForm {...props} onOpenChange={setOpen} />}
                </DialogContent>
            </Dialog>
        </>
    );
}
