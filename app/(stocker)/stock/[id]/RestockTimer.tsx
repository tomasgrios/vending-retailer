"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useNow } from "@/hooks/use-now";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Recording } from "@/services/stockerService";

const COUNTDOWN = 3 * 60;
// Margen para cerrar; coincide con el tope de grabación del equipo (5 minutos)
const LIMIT = COUNTDOWN + 2 * 60;
const REFRESH_MS = 5000;

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

const RESULT = {
    closed: { tone: "success", text: "Puerta cerrada. Si te falta algo, volvé a escanear." },
    not_opened: { tone: "warning", text: "No llegaste a abrirla. Escaneá de nuevo y abrí enseguida." },
    failed: { tone: "danger", text: "La máquina no pudo abrir. Probá de nuevo o reportá el problema." },
    timeout: { tone: "danger", text: "Se terminó el tiempo. Cerrá la puerta." },
} as const;

// Momento en que empezó cada grabación, para que todos los contadores marquen lo mismo
const starts = new Map<string, number>();
const startOf = ({ id, elapsedSeconds }: Recording) => {
    const start = starts.get(id) ?? Date.now() - elapsedSeconds * 1000;
    starts.set(id, start);
    return start;
};

/**
 * Contador de la apertura en curso. Se monta con key = id de la grabación. La versión compacta va
 * sobre la cámara de escaneo.
 */
export function RestockTimer({ recording, compact = false }: { recording: Recording; compact?: boolean }) {
    const router = useRouter();
    const active = recording.state === "recording";
    const now = useNow(1000);
    const [start] = useState(() => startOf(recording));

    // Mientras graba se consulta: al cerrar la puerta el contador desaparece solo
    useEffect(() => {
        // La versión compacta convive con la otra, que ya consulta
        if (!active || compact) return;
        const timer = setInterval(() => router.refresh(), REFRESH_MS);
        return () => clearInterval(timer);
    }, [active, compact, router]);

    const elapsed = Math.max(0, Math.floor((now - start) / 1000));
    const result = recording.state === "recording" ? (elapsed >= LIMIT ? RESULT.timeout : null) : RESULT[recording.state];

    if (result) {
        return <p className={cn("rounded-xl border p-3 text-sm font-medium", TONES[result.tone].box, TONES[result.tone].text)}>{result.text}</p>;
    }

    const late = elapsed >= COUNTDOWN;
    const tone = TONES[late ? "warning" : "info"];
    return (
        <div role="timer" className={cn("rounded-xl border text-center", compact ? "flex shrink-0 items-center justify-center gap-3 p-2" : "p-4", tone.box)}>
            <p className={cn("font-bold tabular-nums", compact ? "text-2xl" : "text-4xl", tone.text)}>{clock((late ? LIMIT : COUNTDOWN) - elapsed)}</p>
            <p className={cn("text-sm font-medium", tone.text)}>
                {late ? "Cerrá la puerta" : recording.opened ? "Reponiendo · cerrá la puerta al terminar" : "Abrí la puerta"}
            </p>
        </div>
    );
}
