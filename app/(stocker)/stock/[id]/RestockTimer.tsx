"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DoorOpen } from "lucide-react";

import { useNow } from "@/hooks/use-now";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Recording } from "@/services/stockerService";

const COUNTDOWN = 3 * 60;
// Margen para cerrar antes de que el equipo deje de grabar
const LIMIT = COUNTDOWN + 2 * 60;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const RESULT = {
    closed: { tone: "success", text: "Puerta cerrada. Si te falta algo, volvé a escanear." },
    not_opened: { tone: "warning", text: "No llegaste a abrirla. Escaneá de nuevo y abrí enseguida." },
    failed: { tone: "danger", text: "La máquina no pudo abrir. Probá de nuevo o reportá el problema." },
    timeout: { tone: "danger", text: "Se terminó el tiempo. Cerrá la puerta." },
} as const;

// Momento en que se abrió cada puerta, para que todos los contadores marquen lo mismo
const starts = new Map<string, number>();
const startOf = (id: string, openedSeconds: number) => {
    const start = starts.get(id) ?? Date.now() - openedSeconds * 1000;
    starts.set(id, start);
    return start;
};

function Countdown({ id, openedSeconds, compact }: { id: string; openedSeconds: number; compact: boolean }) {
    const now = useNow(1000);
    const [start] = useState(() => startOf(id, openedSeconds));
    const elapsed = Math.max(0, Math.floor((now - start) / 1000));
    if (elapsed >= LIMIT) return <Result state="timeout" />;

    const late = elapsed >= COUNTDOWN;
    const tone = TONES[late ? "warning" : "info"];
    return (
        <div role="timer" className={cn("rounded-xl border text-center", compact ? "flex shrink-0 items-center justify-center gap-3 p-2" : "p-4", tone.box)}>
            <p className={cn("font-bold tabular-nums", compact ? "text-2xl" : "text-4xl", tone.text)}>{clock((late ? LIMIT : COUNTDOWN) - elapsed)}</p>
            <p className={cn("text-sm font-medium", tone.text)}>{late ? "Cerrá la puerta" : "Reponiendo · cerrá la puerta al terminar"}</p>
        </div>
    );
}

function Result({ state }: { state: keyof typeof RESULT }) {
    const { tone, text } = RESULT[state];
    return <p className={cn("shrink-0 rounded-xl border p-3 text-sm font-medium", TONES[tone].box, TONES[tone].text)}>{text}</p>;
}

/** Estado de la apertura en curso. La versión compacta va sobre la cámara de escaneo. */
export function RestockTimer({ recording, compact = false }: { recording: Recording; compact?: boolean }) {
    const router = useRouter();
    const { id, state, openedSeconds, doorClosed } = recording;

    // Hasta que la puerta se cierre se consulta. La versión compacta convive con la otra, que ya lo hace
    useEffect(() => {
        if (doorClosed || compact) return;
        const timer = setInterval(() => router.refresh(), openedSeconds === null ? 2000 : 4000);
        return () => clearInterval(timer);
    }, [doorClosed, compact, openedSeconds, router]);

    if (state !== "recording") return <Result state={state} />;
    if (openedSeconds === null) {
        return (
            <div className={cn("flex shrink-0 items-center justify-center gap-3 rounded-xl border", compact ? "p-2" : "p-4", TONES.warning.box)}>
                <DoorOpen className={cn("animate-pulse", compact ? "size-6" : "size-8", TONES.warning.text)} />
                <p className={cn("font-bold uppercase", compact ? "text-lg" : "text-2xl", TONES.warning.text)}>Abrí la puerta</p>
            </div>
        );
    }
    return <Countdown key={id} id={id} openedSeconds={openedSeconds} compact={compact} />;
}
