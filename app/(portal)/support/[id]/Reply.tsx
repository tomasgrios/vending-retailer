"use client";

import { useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Send } from "lucide-react";

import { closeThread, replyThread } from "@/app/actions/supportActions";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

import { useComposer } from "../Composer";

export function Reply({ id, closed }: { id: string; closed: boolean }) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const composer = useComposer();

    // Las respuestas aparecen solas mientras la pantalla está a la vista
    useEffect(() => {
        const timer = setInterval(() => {
            if (document.visibilityState === "visible") router.refresh();
        }, 8000);
        return () => clearInterval(timer);
    }, [router]);

    const run = (call: () => Promise<{ success: boolean; error?: string }>, after?: () => void) =>
        startTransition(async () => {
            const result = await call();
            if (!result.success) toast.add({ title: "No se pudo", description: result.error, type: "error" });
            else after?.();
        });

    return (
        <div className="space-y-3">
            {closed && <p className="text-sm text-muted-foreground">Está cerrada. Si respondés, se vuelve a abrir.</p>}
            {composer.field}
            <div className="flex justify-end gap-2">
                {!closed && (
                    <Button variant="outline" disabled={pending} onClick={() => run(() => closeThread(id))}>
                        <Check />
                        Ya está resuelto
                    </Button>
                )}
                <Button disabled={pending || composer.empty} onClick={() => run(async () => replyThread(id, await composer.fill(new FormData())), composer.reset)}>
                    <Send />
                    Enviar
                </Button>
            </div>
        </div>
    );
}
