"use client";

import { useCallback, useState, useTransition } from "react";
import { Camera, DoorOpen, Flag, QrCode, ScanBarcode, X } from "lucide-react";

import { finishVisit, openDevice, reportProblem } from "@/app/actions/stockerActions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { toUploadableJpeg } from "@/lib/image";
import { unlockAudio } from "@/lib/sounds";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Recording, StockProduct } from "@/services/stockerService";

import { LoadList } from "./LoadList";
import { QrScanner } from "./QrScanner";
import { RestockTimer } from "./RestockTimer";
import { ScanLoader } from "./ScanLoader";
import { useStoredLoads } from "./useStoredLoads";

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
    visit: { id: string; opens: number; recording: Recording | null } | null;
    products: StockProduct[];
}) {
    const [loads, setLoads] = useStoredLoads(visit?.id);
    const [scanningProducts, setScanningProducts] = useState(false);
    const [code, setCode] = useState("");
    const [scanning, setScanning] = useState(false);
    const [note, setNote] = useState("");
    const [photo, setPhoto] = useState<File | null>(null);
    const [reporting, setReporting] = useState(false);
    const [kind, setKind] = useState("");
    const [description, setDescription] = useState("");
    const [pending, startTransition] = useTransition();
    const doorOpen = visit?.recording?.doorClosed === false;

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

    const open = useCallback(
        (value: string) =>
            run(() => openDevice(deviceId, value), "Abrí la puerta ahora"),
        [deviceId],
    );
    const scanned = useCallback(
        (value: string) => {
            setScanning(false);
            setCode(value);
            open(value);
        },
        [open],
    );
    const noCamera = useCallback((reason: string) => {
        setScanning(false);
        toast.add({ title: "Sin cámara", description: `${reason} Escribí el código.`, type: "error" });
    }, []);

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
                    Escaneá el QR pegado en la máquina y abrí enseguida. La apertura queda grabada y la máquina no vende hasta que termines.
                </p>
                {visit?.recording && <RestockTimer recording={visit.recording} />}
                {scanning ? (
                    <div className="space-y-2">
                        <QrScanner onCode={scanned} onUnavailable={noCamera} />
                        <Button variant="outline" className="w-full" onClick={() => setScanning(false)}>
                            <X />
                            Cancelar
                        </Button>
                    </div>
                ) : (
                    <Button className="h-11 w-full" disabled={pending} onClick={() => {
                        unlockAudio();
                        setScanning(true);
                    }}>
                        <QrCode />
                        {visit ? "Escanear para abrir de nuevo" : "Escanear QR y abrir"}
                    </Button>
                )}
                <div className="flex gap-2">
                    <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="O escribí el código" autoCapitalize="characters" />
                    <Button variant="outline" disabled={pending || !code.trim()} onClick={() => open(code)}>
                        <DoorOpen />
                        Abrir
                    </Button>
                </div>

                {visit && (
                    <div className="space-y-3 border-t border-border pt-3">
                        {products.length > 0 && (
                            <>
                                <Button variant="outline" className="h-11 w-full" onClick={() => {
                                    unlockAudio();
                                    setScanningProducts(true);
                                }}>
                                    <ScanBarcode />
                                    Escanear productos
                                </Button>
                                <LoadList products={products} loads={loads} onChange={setLoads} />
                            </>
                        )}
                        {scanningProducts && (
                            <ScanLoader
                                products={products}
                                loads={loads}
                                recording={visit.recording}
                                onChange={setLoads}
                                onClose={() => setScanningProducts(false)}
                            />
                        )}
                        <p className="text-sm font-medium">Cuando termines, sacá la foto de cómo quedó.</p>
                        <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-border text-sm font-medium">
                            <Camera className="size-4" />
                            {photo ? "Foto lista · cambiar" : "Sacar foto"}
                            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
                        </label>
                        <Textarea className="resize-none" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Nota para el comercio (opcional)" />
                        {doorOpen && (
                            <p className={cn("rounded-xl border p-3 text-sm font-medium", TONES.danger.box, TONES.danger.text)}>
                                La puerta sigue abierta. Cerrala para poder terminar.
                            </p>
                        )}
                        <Button className="w-full" disabled={pending || !photo || doorOpen} onClick={finish}>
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
