"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createBarcodeReader } from "@/lib/barcode";
import { TONES } from "@/lib/semantic-colors";
import { scanFeedback } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import type { Recording, StockProduct } from "@/services/stockerService";

import { clampLoad, loadTotals, type Loads } from "./LoadList";
import { RestockTimer } from "./RestockTimer";

const SCAN_INTERVAL_MS = 200;
// El mismo código vuelve a contar recién cuando dejó de verse este tiempo
const REPEAT_GAP_MS = 1500;

// Un UPC de 12 dígitos es el mismo código que el EAN con un cero adelante
const sameCode = (a: string, b: string) => a.replace(/\D/g, "").replace(/^0+/, "") === b.replace(/\D/g, "").replace(/^0+/, "");

/** "Súper reposición": escanear producto, decir cuántos, siguiente. */
export function ScanLoader({
    products,
    loads,
    recording,
    onChange,
    onClose,
}: {
    products: StockProduct[];
    loads: Loads;
    recording: Recording | null;
    onChange: (loads: Loads) => void;
    onClose: () => void;
}) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const last = useRef({ code: "", seenAt: 0 });
    const [scanned, setScanned] = useState<string | null>(null);
    const [quantity, setQuantity] = useState("");
    const [removing, setRemoving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // Con un producto en pantalla no se lee otro
    const paused = useRef(false);

    const product = scanned ? products.find((p) => sameCode(p.ean, scanned)) : undefined;
    const loaded = product ? (loads[product.id] ?? 0) : 0;
    const { added, removed } = loadTotals(loads);

    // Suena y vibra según si el producto va en esta máquina
    const found = Boolean(product);
    useEffect(() => {
        if (scanned) scanFeedback(found);
    }, [scanned, found]);

    // La cámara queda abierta mientras esté esta pantalla
    useEffect(() => {
        let stream: MediaStream | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let cancelled = false;

        async function start() {
            if (!navigator.mediaDevices?.getUserMedia) {
                setError("La cámara solo funciona en una conexión segura.");
                return;
            }
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
            } catch (e) {
                const denied = e instanceof DOMException && e.name === "NotAllowedError";
                setError(denied ? "No tenemos permiso para usar la cámara." : "No encontramos una cámara disponible.");
                return;
            }
            const video = videoRef.current;
            if (cancelled || !video) {
                stream.getTracks().forEach((t) => t.stop());
                return;
            }
            video.srcObject = stream;
            await video.play().catch(() => {});
            const reader = await createBarcodeReader().catch(() => null);
            if (!reader) {
                setError("No se pudo cargar el lector de códigos.");
                return;
            }

            const tick = async () => {
                if (cancelled) return;
                try {
                    if (video.readyState >= 2) {
                        const [first] = await reader.detect(video);
                        const code = first?.rawValue;
                        if (code && !cancelled) {
                            const repeated = code === last.current.code && Date.now() - last.current.seenAt < REPEAT_GAP_MS;
                            last.current = { code, seenAt: Date.now() };
                            if (!repeated && !paused.current) {
                                paused.current = true;
                                setScanned(code);
                            }
                        }
                    }
                } catch {
                    // un cuadro que no se pudo leer: seguimos con el próximo
                }
                timer = setTimeout(tick, SCAN_INTERVAL_MS);
            };
            void tick();
        }

        void start();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            stream?.getTracks().forEach((t) => t.stop());
        };
    }, []);

    // Sugerencia: lo que falta para el ideal, si el comercio lo definió
    const missing = !removing && product?.idealQuantity != null ? Math.max(product.idealQuantity - (product.quantity ?? 0) - loaded, 0) : 0;
    const value = quantity === "" ? missing || 1 : Number(quantity);
    const set = (n: number) => setQuantity(String(Math.min(999, Math.max(1, n))));

    const next = () => {
        setScanned(null);
        setQuantity("");
        setRemoving(false);
        paused.current = false;
    };
    const add = () => {
        if (!product) return;
        onChange({ ...loads, [product.id]: clampLoad(loaded + (removing ? -value : value)) });
        next();
    };

    return (
        <div className="fixed inset-0 z-50 flex h-dvh flex-col gap-3 overflow-y-auto bg-background p-4">
            {recording && <RestockTimer recording={recording} compact />}

            <div className="relative min-h-48 flex-1 overflow-hidden rounded-2xl bg-foreground/90">
                <video ref={videoRef} playsInline muted className="absolute inset-0 size-full object-cover" />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-1/3 w-4/5 rounded-xl border-4 border-primary" />
                </div>
                <p className="absolute inset-x-3 bottom-3 rounded-lg bg-background/80 px-3 py-1.5 text-center text-sm font-medium">
                    {error ?? "Apuntá al código de barras"}
                </p>
            </div>

            {scanned && !product && (
                <Card className={cn("gap-2 p-4", TONES.warning.box)}>
                    <p className={cn("text-sm font-semibold", TONES.warning.text)}>Este producto no va en esta máquina</p>
                    <p className="text-xs text-muted-foreground tabular-nums">Código {scanned}</p>
                    <Button variant="outline" onClick={next}>
                        Seguir escaneando
                    </Button>
                </Card>
            )}

            {product && (
                <Card className="gap-3 p-4">
                    <div className="flex items-center gap-3">
                        {product.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- bucket público
                            <img src={product.imageUrl} alt="" className="size-14 rounded-lg object-cover" />
                        ) : (
                            <span className="flex size-14 items-center justify-center rounded-lg bg-muted">
                                <ImageOff className="size-5 text-muted-foreground" />
                            </span>
                        )}
                        <div className="min-w-0">
                            <p className="line-clamp-2 font-semibold">{product.name}</p>
                            <p className="text-xs text-muted-foreground">
                                {product.quantity !== null && `Había ${product.quantity}. `}
                                {loaded > 0 && `Ya cargaste ${loaded}.`}
                                {loaded < 0 && `Ya retiraste ${-loaded}.`}
                            </p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {[false, true].map((remove) => (
                            <Button
                                key={String(remove)}
                                variant="outline"
                                aria-pressed={removing === remove}
                                className={cn(removing === remove && TONES[remove ? "danger" : "success"].badge)}
                                onClick={() => {
                                    setRemoving(remove);
                                    setQuantity("");
                                }}
                            >
                                {remove ? "Retirar" : "Cargar"}
                            </Button>
                        ))}
                    </div>
                    <p className="text-sm font-medium">{removing ? "¿Cuántas retirás?" : "¿Cuántas cargás?"}</p>
                    <div className="flex items-center justify-center gap-2">
                        <Button size="icon" variant="outline" aria-label="Una menos" disabled={value <= 1} onClick={() => set(value - 1)}>
                            <Minus />
                        </Button>
                        <Input
                            inputMode="numeric"
                            aria-label="Cantidad"
                            className="h-12 w-24 text-center text-2xl font-bold tabular-nums"
                            placeholder={String(value)}
                            value={quantity}
                            onChange={(e) => setQuantity(e.target.value.replace(/\D/g, "").slice(0, 3))}
                        />
                        <Button size="icon" variant="outline" aria-label="Una más" onClick={() => set(value + 1)}>
                            <Plus />
                        </Button>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={next}>
                            Cancelar
                        </Button>
                        <Button className="flex-1" disabled={value < 1} onClick={add}>
                            {removing ? "Retirar" : "Sumar"} {value}
                        </Button>
                    </div>
                </Card>
            )}

            {!scanned && (
                <Button className="h-11 shrink-0" onClick={onClose}>
                    Listo
                    {added > 0 && ` · +${added}`}
                    {removed > 0 && ` · −${removed}`}
                </Button>
            )}
        </div>
    );
}
