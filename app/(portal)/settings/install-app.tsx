"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus } from "lucide-react";

import { Button } from "@/components/ui/button";

// El evento que dispara Chrome/Edge/Android cuando la app se puede instalar
interface InstallEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Env = "installed" | "ios" | "other";

const noopSubscribe = () => () => {};

function getEnv(): Env {
    const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return "installed";
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios" : "other";
}

/** Botón para instalar la app en el celular. En iPhone no existe botón: se explica el paso a paso. */
export function InstallApp() {
    const env = useSyncExternalStore(noopSubscribe, getEnv, () => "other" as Env);
    const [event, setEvent] = useState<InstallEvent | null>(null);
    const [done, setDone] = useState(false);

    useEffect(() => {
        const onPrompt = (e: Event) => {
            e.preventDefault(); // guardamos el evento para dispararlo con nuestro botón
            setEvent(e as InstallEvent);
        };
        const onInstalled = () => {
            setEvent(null);
            setDone(true);
        };
        window.addEventListener("beforeinstallprompt", onPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("beforeinstallprompt", onPrompt);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    async function install() {
        if (!event) return;
        await event.prompt();
        const { outcome } = await event.userChoice;
        if (outcome === "accepted") setDone(true);
        setEvent(null); // el navegador solo permite usarlo una vez
    }

    if (env === "installed" || done) {
        return (
            <p className="text-sm text-muted-foreground">
                Ya la tenés instalada en este dispositivo.
            </p>
        );
    }

    if (event) {
        return (
            <Button onClick={install}>
                <Download />
                Instalar el portal
            </Button>
        );
    }

    if (env === "ios") {
        return (
            <ol className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                    <Share className="size-4 shrink-0 text-primary" />
                    Tocá <strong className="text-foreground">Compartir</strong> en Safari.
                </li>
                <li className="flex items-center gap-2">
                    <SquarePlus className="size-4 shrink-0 text-primary" />
                    Elegí <strong className="text-foreground">Agregar a inicio</strong>.
                </li>
            </ol>
        );
    }

    return (
        <p className="text-sm text-muted-foreground">
            Abrí el menú del navegador (⋮) y elegí{" "}
            <strong className="text-foreground">Instalar app</strong> o{" "}
            <strong className="text-foreground">Agregar a la pantalla de inicio</strong>.
        </p>
    );
}
