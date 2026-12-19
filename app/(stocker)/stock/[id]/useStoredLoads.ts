"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import type { Loads } from "./LoadList";

const EVENT = "vending:loads";

const subscribe = (onChange: () => void) => {
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
};

const read = (key: string) => {
    try {
        return localStorage.getItem(key) ?? "{}";
    } catch {
        return "{}";
    }
};

/** Lo cargado en la visita queda en el celular: no se pierde si se cierra la app. */
export function useStoredLoads(visitId: string | undefined) {
    const key = `loads:${visitId ?? "new"}`;
    const raw = useSyncExternalStore(subscribe, () => read(key), () => "{}");
    const loads = useMemo<Loads>(() => {
        try {
            return JSON.parse(raw);
        } catch {
            return {};
        }
    }, [raw]);
    const setLoads = useCallback(
        (next: Loads) => {
            try {
                if (Object.keys(next).length === 0) localStorage.removeItem(key);
                else localStorage.setItem(key, JSON.stringify(next));
            } catch {
                // sin almacenamiento (modo privado) se pierde al recargar
            }
            window.dispatchEvent(new Event(EVENT));
        },
        [key],
    );
    return [loads, setLoads] as const;
}
