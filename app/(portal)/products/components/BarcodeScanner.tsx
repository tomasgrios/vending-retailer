"use client";

import { useEffect, useRef, useState } from "react";
import { Keyboard, X } from "lucide-react";

import { Button } from "@/components/ui/button";

// BarcodeDetector todavía no está en los tipos de TypeScript
interface DetectedBarcode {
    rawValue: string;
}
interface BarcodeDetectorLike {
    detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => BarcodeDetectorLike;

const FORMATS = ["ean_13", "ean_8", "upc_a", "upc_e"];

function getDetectorCtor(): BarcodeDetectorCtor | null {
    if (typeof window === "undefined") return null;
    return (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector ?? null;
}

interface BarcodeScannerProps {
    onDetect: (code: string) => void;
    onClose: () => void;
}

/** Abre la cámara trasera y lee el código de barras apenas lo enfocás. */
export function BarcodeScanner({ onDetect, onClose }: BarcodeScannerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    // Se monta recién al tocar "Escanear", ya en el navegador
    const [supported] = useState(() => getDetectorCtor() !== null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const Ctor = getDetectorCtor();
        if (!Ctor) return;
        const Detector: BarcodeDetectorCtor = Ctor;

        let stream: MediaStream | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let cancelled = false;

        async function start() {
            if (!navigator.mediaDevices?.getUserMedia) {
                setError("La cámara solo funciona en una conexión segura (https).");
                return;
            }
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: "environment" } },
                    audio: false,
                });
            } catch (e) {
                const denied = e instanceof DOMException && e.name === "NotAllowedError";
                setError(
                    denied
                        ? "No pudimos usar la cámara. Habilitá el permiso en tu navegador y probá de nuevo."
                        : "No encontramos una cámara disponible.",
                );
                return;
            }
            if (cancelled) {
                stream.getTracks().forEach((t) => t.stop());
                return;
            }

            const video = videoRef.current;
            if (!video) return;
            video.srcObject = stream;
            await video.play().catch(() => {});

            const detector = new Detector({ formats: FORMATS });
            const tick = async () => {
                if (cancelled) return;
                try {
                    if (video.readyState >= 2) {
                        const [first] = await detector.detect(video);
                        if (first?.rawValue) {
                            navigator.vibrate?.(60);
                            onDetect(first.rawValue);
                            return;
                        }
                    }
                } catch {
                    // un cuadro que no se pudo leer: seguimos con el próximo
                }
                timer = setTimeout(tick, 200);
            };
            tick();
        }

        start();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            stream?.getTracks().forEach((t) => t.stop());
        };
    }, [onDetect]);

    const message = !supported
        ? "Este navegador no puede leer códigos con la cámara. Probá con Chrome en Android, o escribí el número del código a mano."
        : error;

    return (
        <div className="overflow-hidden rounded-2xl border bg-card">
            {message ? (
                <div className="flex flex-col items-center gap-3 p-6 text-center">
                    <Keyboard className="size-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">{message}</p>
                    <Button type="button" variant="outline" size="sm" onClick={onClose}>
                        Escribir el código a mano
                    </Button>
                </div>
            ) : (
                <div className="relative aspect-4/3 bg-black">
                    <video
                        ref={videoRef}
                        playsInline
                        muted
                        className="size-full object-cover"
                    />
                    {/* Guía para encuadrar el código */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="relative h-1/3 w-4/5 rounded-xl border-2 border-primary/90 shadow-[0_0_0_9999px] shadow-black/45">
                            <div className="absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 animate-pulse bg-primary" />
                        </div>
                    </div>
                    <p className="absolute inset-x-0 bottom-3 text-center text-sm font-medium text-white drop-shadow">
                        Apuntá al código de barras
                    </p>
                    <Button
                        type="button"
                        variant="secondary"
                        size="icon-sm"
                        aria-label="Cerrar cámara"
                        className="absolute top-2 right-2"
                        onClick={onClose}
                    >
                        <X />
                    </Button>
                </div>
            )}
        </div>
    );
}
