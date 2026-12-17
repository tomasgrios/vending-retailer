"use client";

import { useEffect, useState, useTransition } from "react";
import { Copy, Send } from "lucide-react";

import { telegramAction } from "@/app/actions/portalActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { TelegramStatus } from "@/services/portalService";

const OPTIONS = [
    { key: "sales", title: "Cada venta", text: "Un mensaje cuando se confirma una compra." },
    { key: "offline", title: "Máquina sin conexión", text: "Para revisarla cuanto antes." },
    { key: "weekly", title: "Resumen semanal", text: "Los lunes a las 9: cuánto vendiste y qué salió más." },
] as const;

const success = (title: string) => {
    toast.add({ title, type: "success" });
};
const fail = (description: string) => {
    toast.add({ title: "No se pudo completar", description, type: "error" });
};

/** https://t.me/<bot>?start=<code> → lo que hace falta para vincular sin la app. */
function linkParts(url: string) {
    const parsed = new URL(url);
    const bot = parsed.pathname.slice(1);
    const code = parsed.searchParams.get("start") ?? "";
    const deepLink = encodeURIComponent(`tg://resolve?domain=${bot}&start=${code}`);
    return { web: `https://web.telegram.org/k/?tgaddr=${deepLink}`, command: `/start ${code}`, bot };
}

const copy = (text: string, done: string) =>
    navigator.clipboard
        .writeText(text)
        .then(() => success(done))
        .catch(() => fail("No se pudo copiar."));

export function TelegramCard({ initial }: { initial: TelegramStatus }) {
    const [status, setStatus] = useState(initial);
    const [url, setUrl] = useState<string | null>(null);
    const [busy, startTransition] = useTransition();

    // Mientras se espera el "Start" en Telegram, se consulta si ya quedó vinculado
    useEffect(() => {
        if (!url) return;
        const timer = setInterval(async () => {
            const res = await telegramAction({ type: "status" });
            if (res.success && res.data && "linked" in res.data && res.data.linked) {
                setStatus(res.data);
                setUrl(null);
                success("¡Telegram conectado!");
            }
        }, 3000);
        return () => clearInterval(timer);
    }, [url]);

    const connect = () =>
        startTransition(async () => {
            const res = await telegramAction({ type: "link" });
            if (!res.success) return fail(res.error);
            if (res.data && "url" in res.data) {
                setUrl(res.data.url);
                window.open(res.data.url, "_blank", "noopener,noreferrer");
            }
        });

    const update = (next: TelegramStatus) => {
        const previous = status;
        setStatus(next);
        startTransition(async () => {
            const res = await telegramAction({ type: "preferences", preferences: next });
            if (!res.success) {
                setStatus(previous);
                fail(res.error);
            }
        });
    };

    const run = (type: "test" | "unlink") =>
        startTransition(async () => {
            const res = await telegramAction({ type });
            if (!res.success) return fail(res.error);
            if (type === "unlink" && res.data && "linked" in res.data) setStatus(res.data);
            success(type === "test" ? "Mensaje enviado" : "Telegram desconectado");
        });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                    Avisos en tu celular
                    {status.linked && (
                        <Badge variant="outline" className={TONES.success.badge}>
                            Conectado
                        </Badge>
                    )}
                </CardTitle>
                <CardDescription>Enterate de tus ventas por Telegram.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {!status.available ? (
                    <p className="text-sm text-muted-foreground">Todavía no está disponible.</p>
                ) : !status.linked ? (
                    <div className="flex flex-col items-start gap-3">
                        {url ? (
                            <>
                                <p className="text-sm text-muted-foreground">
                                    Tocá <strong>Iniciar</strong> en Telegram. El enlace vence en
                                    10 minutos.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        nativeButton={false}
                                        render={
                                            <a href={url} target="_blank" rel="noopener noreferrer">
                                                <Send />
                                                Abrir Telegram
                                            </a>
                                        }
                                    />
                                    <Button variant="outline" onClick={() => copy(url, "Enlace copiado")}>
                                        <Copy />
                                        Copiar enlace
                                    </Button>
                                    <Button
                                        variant="outline"
                                        nativeButton={false}
                                        render={
                                            <a href={linkParts(url).web} target="_blank" rel="noopener noreferrer">
                                                Abrir en Telegram Web
                                            </a>
                                        }
                                    />
                                </div>
                                <div className="w-full space-y-1 rounded-xl bg-muted/60 p-3">
                                    <p className="text-xs text-muted-foreground">
                                        ¿No pasa nada? Buscá @{linkParts(url).bot} en Telegram y
                                        mandale este mensaje:
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => copy(linkParts(url).command, "Mensaje copiado")}
                                        className="flex w-full items-center justify-between gap-2 text-left font-mono text-sm break-all"
                                    >
                                        {linkParts(url).command}
                                        <Copy className="size-4 shrink-0 text-muted-foreground" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <Button onClick={connect} disabled={busy}>
                                <Send />
                                Conectar Telegram
                            </Button>
                        )}
                    </div>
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
                                        onClick={() => update({ ...status, [key]: !status[key] })}
                                        className="flex w-full items-center justify-between gap-4 py-3 text-left"
                                    >
                                        <span>
                                            <span className="block text-sm font-medium">{title}</span>
                                            <span className="block text-xs text-muted-foreground">
                                                {text}
                                            </span>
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
                            <Button variant="outline" size="sm" disabled={busy} onClick={() => run("test")}>
                                Mandar prueba
                            </Button>
                            <Button variant="ghost" size="sm" disabled={busy} onClick={() => run("unlink")}>
                                Desconectar
                            </Button>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
