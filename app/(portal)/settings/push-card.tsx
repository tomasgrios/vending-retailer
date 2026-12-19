"use client";

import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { Bell, BellOff, Share, SquarePlus } from "lucide-react";

import { pushAction } from "@/app/actions/portalActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { PushStatus } from "@/services/portalService";

const OPTIONS = [
    { key: "sales", title: "Cada venta", text: "Una notificación cuando se confirma una compra." },
    { key: "offline", title: "Máquina sin conexión", text: "Para revisarla cuanto antes." },
    { key: "stock", title: "Stock bajo", text: "Cuando un producto llega al mínimo en una máquina." },
    { key: "weekly", title: "Resumen semanal", text: "Los lunes a las 9: cuánto vendiste y qué salió más." },
] as const;

type Prefs = Pick<PushStatus, "sales" | "offline" | "weekly" | "stock">;

type Support = "checking" | "supported" | "needs-install" | "unsupported";

const noopSubscribe = () => () => {};

/** iPhone/iPad solo habilitan las notificaciones si el portal está instalado en la pantalla de inicio. */
function getSupport(): Support {
    const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) {
        return "supported";
    }
    return ios && !standalone ? "needs-install" : "unsupported";
}

const ok = (title: string) => {
    toast.add({ title, type: "success" });
};
const fail = (description: string) => {
    toast.add({ title: "No se pudo completar", description, type: "error" });
};

/** La clave VAPID viene en base64url; el navegador la pide como bytes. */
function keyToBytes(base64Url: string) {
    const padded = base64Url.padEnd(base64Url.length + ((4 - (base64Url.length % 4)) % 4), "=");
    const raw = atob(padded.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
}

/** Notificaciones nativas en ESTE dispositivo: cada celular elige cuáles recibe. */
export function PushCard() {
    const support = useSyncExternalStore(noopSubscribe, getSupport, () => "checking" as Support);
    const [status, setStatus] = useState<PushStatus | null>(null);
    const [endpoint, setEndpoint] = useState<string | null>(null);
    const [denied, setDenied] = useState(false);
    const [ready, setReady] = useState(false);
    const [busy, startTransition] = useTransition();

    // Al abrir: ¿este navegador ya está suscripto? (el estado real lo tiene el navegador)
    useEffect(() => {
        if (support !== "supported") return;
        let cancelled = false;
        (async () => {
            if (Notification.permission === "denied") setDenied(true);
            const registration = await navigator.serviceWorker.getRegistration("/");
            const current = await registration?.pushManager.getSubscription();
            const res = await pushAction({ type: "status", endpoint: current?.endpoint });
            if (cancelled) return;
            if (res.success && res.data && "available" in res.data) {
                setStatus(res.data);
                setEndpoint(res.data.subscribed ? (current?.endpoint ?? null) : null);
            }
            setReady(true);
        })();
        return () => {
            cancelled = true;
        };
    }, [support]);

    const activate = () =>
        startTransition(async () => {
            if (!status?.publicKey) return fail("Todavía no está disponible.");
            try {
                const permission = await Notification.requestPermission();
                if (permission !== "granted") {
                    setDenied(permission === "denied");
                    return fail("Para recibir avisos tenés que permitir las notificaciones.");
                }
                const registration = await navigator.serviceWorker.register("/sw.js");
                await navigator.serviceWorker.ready;
                const subscription =
                    (await registration.pushManager.getSubscription()) ??
                    (await registration.pushManager.subscribe({
                        userVisibleOnly: true,
                        applicationServerKey: keyToBytes(status.publicKey) as BufferSource,
                    }));
                const res = await pushAction({ type: "subscribe", subscription: subscription.toJSON() });
                if (!res.success) return fail(res.error);
                if (res.data && "available" in res.data) setStatus(res.data);
                setEndpoint(subscription.endpoint);
                ok("¡Avisos activados en este celular!");
            } catch (error) {
                console.error(error);
                fail("No pudimos activar los avisos en este dispositivo.");
            }
        });

    const update = (next: Prefs) => {
        if (!endpoint || !status) return;
        const previous = status;
        setStatus({ ...status, ...next });
        startTransition(async () => {
            const res = await pushAction({ type: "preferences", endpoint, preferences: next });
            if (!res.success) {
                setStatus(previous);
                fail(res.error);
            }
        });
    };

    const test = () =>
        startTransition(async () => {
            if (!endpoint) return;
            const res = await pushAction({ type: "test", endpoint });
            if (res.success) ok("Notificación enviada");
            else fail(res.error);
        });

    const deactivate = () =>
        startTransition(async () => {
            if (!endpoint) return;
            const registration = await navigator.serviceWorker.getRegistration("/");
            const subscription = await registration?.pushManager.getSubscription();
            await subscription?.unsubscribe();
            const res = await pushAction({ type: "unsubscribe", endpoint });
            if (!res.success) return fail(res.error);
            if (res.data && "available" in res.data) setStatus(res.data);
            setEndpoint(null);
            ok("Avisos desactivados en este celular");
        });

    const active = Boolean(endpoint);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                    Notificaciones de la app
                    {active && (
                        <Badge variant="outline" className={TONES.success.badge}>
                            Activadas
                        </Badge>
                    )}
                </CardTitle>
                <CardDescription>
                    Recibí cada venta como una notificación del celular, aunque tengas el portal cerrado.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {support === "needs-install" ? (
                    <div className="space-y-2 text-sm text-muted-foreground">
                        <p>En iPhone primero tenés que instalar el portal en tu pantalla de inicio:</p>
                        <ol className="space-y-2">
                            <li className="flex items-center gap-2">
                                <Share className="size-4 shrink-0 text-primary" />
                                Tocá <strong className="text-foreground">Compartir</strong> en Safari.
                            </li>
                            <li className="flex items-center gap-2">
                                <SquarePlus className="size-4 shrink-0 text-primary" />
                                Elegí <strong className="text-foreground">Agregar a inicio</strong> y abrilo desde ahí.
                            </li>
                        </ol>
                    </div>
                ) : support === "unsupported" ? (
                    <p className="text-sm text-muted-foreground">
                        Este navegador no permite notificaciones. Probá desde Chrome en el celular.
                    </p>
                ) : support === "checking" || !ready ? (
                    <p className="text-sm text-muted-foreground">Revisando…</p>
                ) : !status?.available ? (
                    <p className="text-sm text-muted-foreground">Todavía no está disponible.</p>
                ) : denied && !active ? (
                    <p className="flex items-start gap-2 text-sm text-muted-foreground">
                        <BellOff className="mt-0.5 size-4 shrink-0" />
                        Bloqueaste las notificaciones de este sitio. Habilitalas desde la configuración
                        del navegador (el candado junto a la dirección) y volvé a intentar.
                    </p>
                ) : !active ? (
                    <Button onClick={activate} disabled={busy}>
                        <Bell />
                        Activar en este celular
                    </Button>
                ) : (
                    <>
                        <ul className="divide-y">
                            {OPTIONS.map(({ key, title, text }) => (
                                <li key={key}>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={status[key]}
                                        disabled={busy}
                                        onClick={() =>
                                            update({
                                                sales: status.sales,
                                                offline: status.offline,
                                                weekly: status.weekly,
                                                stock: status.stock,
                                                [key]: !status[key],
                                            })
                                        }
                                        className="flex w-full items-center justify-between gap-4 py-3 text-left"
                                    >
                                        <span>
                                            <span className="block text-sm font-medium">{title}</span>
                                            <span className="block text-xs text-muted-foreground">{text}</span>
                                        </span>
                                        <span
                                            className={cn(
                                                "flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                                                status[key] ? "bg-primary" : "bg-muted",
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    "size-5 rounded-full bg-background shadow-sm transition-transform",
                                                    status[key] && "translate-x-5",
                                                )}
                                            />
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" disabled={busy} onClick={test}>
                                Mandar prueba
                            </Button>
                            <Button variant="outline" size="sm" disabled={busy} onClick={deactivate}>
                                Desactivar en este celular
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
