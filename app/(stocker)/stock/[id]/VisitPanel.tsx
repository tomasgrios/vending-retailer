"use client";

import { useState, useTransition } from "react";
import { Camera, DoorOpen, Flag } from "lucide-react";

import { finishVisit, openDevice, reportProblem } from "@/app/actions/stockerActions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { toUploadableJpeg } from "@/lib/image";
import { cn } from "@/lib/utils";
import type { StockProduct } from "@/services/stockerService";

import { LoadList, type Loads } from "./LoadList";

const PROBLEMS = [
    { value: "broken", label: "Rota o no abre" },
    { value: "cooling", label: "No enfría" },
    { value: "dirty", label: "Sucia" },
    { value: "expired", label: "Producto vencido" },
    { value: "other", label: "Otro" },
];

export function VisitPanel({
    deviceId,
    visit,
    products,
}: {
    deviceId: string;
    visit: { id: string; opens: number } | null;
    products: StockProduct[];
}) {
    const [loads, setLoads] = useState<Loads>({});
    const [code, setCode] = useState("");
    const [note, setNote] = useState("");
    const [photo, setPhoto] = useState<File | null>(null);
    const [reporting, setReporting] = useState(false);
    const [kind, setKind] = useState("");
    const [description, setDescription] = useState("");
    const [pending, startTransition] = useTransition();

    const run = (call: () => Promise<{ success: boolean; error?: string }>, done: string, after?: () => void) =>
        startTransition(async () => {
            const result = await call();
            if (!result.success) {
                toast.add({ title: "No se pudo", description: result.error, type: "error" });
                return;
            }
            toast.add({ title: done, type: "success" });
            after?.();
        });

    const finish = () => {
        if (!visit || !photo) return;
        run(
            async () => {
                const form = new FormData();
                try {
                    form.set("image", await toUploadableJpeg(photo), "reposicion.jpg");
                } catch {
                    return { success: false, error: "No pudimos leer esa foto." };
                }
                form.set("note", note);
                form.set(
                    "loaded",
                    JSON.stringify(Object.entries(loads).map(([productId, quantity]) => ({ productId, quantity }))),
                );
                return finishVisit(visit.id, form);
            },
            "Reposición terminada",
            () => {
                setPhoto(null);
                setNote("");
                setCode("");
                setLoads({});
            },
        );
    };

    return (
        <>
            <Card className="gap-3 p-4">
                <h2 className="text-sm font-semibold">{visit ? "Reposición en curso" : "Empezar reposición"}</h2>
                <p className="text-sm text-muted-foreground">
                    Escribí el código del QR pegado en la máquina para abrirla. La apertura queda grabada.
                </p>
                <div className="flex gap-2">
                    <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código de la máquina" autoCapitalize="characters" />
                    <Button disabled={pending || !code.trim()} onClick={() => run(() => openDevice(deviceId, code), "Puerta abierta")}>
                        <DoorOpen />
                        {visit ? "Abrir de nuevo" : "Abrir"}
                    </Button>
                </div>

                {visit && (
                    <div className="space-y-3 border-t border-border pt-3">
                        {products.length > 0 && <LoadList products={products} loads={loads} onChange={setLoads} />}
                        <p className="text-sm font-medium">Cuando termines, sacá la foto de cómo quedó.</p>
                        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border text-sm font-medium">
                            <Camera className="size-4" />
                            {photo ? "Foto lista · cambiar" : "Sacar foto"}
                            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
                        </label>
                        <Textarea className="resize-none" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nota para el comercio (opcional)" />
                        <Button className="w-full" disabled={pending || !photo} onClick={finish}>
                            Terminar reposición
                        </Button>
                    </div>
                )}
            </Card>

            {reporting ? (
                <Card className="gap-3 p-4">
                    <h2 className="text-sm font-semibold">Reportar un problema</h2>
                    <div className="flex flex-wrap gap-2">
                        {PROBLEMS.map((p) => (
                            <Button key={p.value} size="sm" variant={kind === p.value ? "default" : "outline"} className={cn("rounded-full")} onClick={() => setKind(p.value)}>
                                {p.label}
                            </Button>
                        ))}
                    </div>
                    <Textarea className="resize-none" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Contá qué pasa" />
                    <Button
                        disabled={pending || !kind}
                        onClick={() =>
                            run(() => reportProblem(deviceId, { kind, description }), "Problema reportado", () => {
                                setReporting(false);
                                setKind("");
                                setDescription("");
                            })
                        }
                    >
                        Enviar reporte
                    </Button>
                </Card>
            ) : (
                <Button variant="outline" className="w-full" onClick={() => setReporting(true)}>
                    <Flag />
                    Reportar un problema
                </Button>
            )}
        </>
    );
}
