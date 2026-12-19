"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";

import { parseMachineCode } from "@/lib/machine-code";
import { scanFeedback } from "@/lib/sounds";

const SCAN_INTERVAL_MS = 150;
// Achicar el cuadro hace la lectura mucho más rápida
const DECODE_WIDTH = 480;

/** Lee el QR pegado en la máquina con la cámara trasera. jsQR funciona también en iPhone. */
export function QrScanner({ onCode, onUnavailable }: { onCode: (code: string) => void; onUnavailable: (reason: string) => void }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [foreign, setForeign] = useState(false);

    useEffect(() => {
        let stream: MediaStream | null = null;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let cancelled = false;
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", { willReadFrequently: true });

        const tick = () => {
            const video = videoRef.current;
            if (cancelled || !video || !context) return;
            if (video.readyState >= 2 && video.videoWidth) {
                const scale = Math.min(1, DECODE_WIDTH / video.videoWidth);
                canvas.width = Math.round(video.videoWidth * scale);
                canvas.height = Math.round(video.videoHeight * scale);
                context.drawImage(video, 0, 0, canvas.width, canvas.height);
                const frame = context.getImageData(0, 0, canvas.width, canvas.height);
                const text = jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "dontInvert" })?.data;
                if (text) {
                    const code = parseMachineCode(text);
                    if (code) {
                        scanFeedback(true);
                        onCode(code);
                        return;
                    }
                    setForeign(true);
                }
            }
            timer = setTimeout(tick, SCAN_INTERVAL_MS);
        };

        async function start() {
            if (!navigator.mediaDevices?.getUserMedia) {
                onUnavailable("La cámara solo funciona en una conexión segura.");
                return;
            }
            try {
                stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
            } catch (e) {
                const denied = e instanceof DOMException && e.name === "NotAllowedError";
                onUnavailable(denied ? "No tenemos permiso para usar la cámara." : "No encontramos una cámara disponible.");
                return;
            }
            const video = videoRef.current;
            if (cancelled || !video) {
                stream.getTracks().forEach((t) => t.stop());
                return;
            }
            video.srcObject = stream;
            await video.play().catch(() => {});
            tick();
        }

        void start();

        return () => {
            cancelled = true;
            if (timer) clearTimeout(timer);
            stream?.getTracks().forEach((t) => t.stop());
        };
    }, [onCode, onUnavailable]);

    return (
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-foreground/90">
            <video ref={videoRef} playsInline muted className="size-full object-cover" />
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="size-3/5 rounded-2xl border-4 border-primary" />
            </div>
            <p className="absolute inset-x-3 bottom-3 rounded-lg bg-background/80 px-3 py-1.5 text-center text-sm font-medium">
                {foreign ? "Ese QR no es de una máquina de Vending" : "Apuntá al QR de la máquina"}
            </p>
        </div>
    );
}
