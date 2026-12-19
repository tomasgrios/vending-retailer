"use client";

import { useState } from "react";
import { Check, Copy, QrCode } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { formatMachineCode } from "@/lib/machine-code";
import { cn } from "@/lib/utils";

/** Código del QR asignado a la máquina, con un toque para copiarlo. */
export function QrCodeRow({ code, className }: { code: string | null; className?: string }) {
    const [copied, setCopied] = useState(false);

    const copy = async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.add({ title: "No se pudo copiar", description: text, type: "error" });
        }
    };

    return (
        <div className={cn("flex min-h-12 items-center gap-2 border-t px-4 py-2 text-xs text-muted-foreground", className)}>
            <QrCode className="size-4 shrink-0" />
            {code ? (
                <>
                    <span>
                        QR asignado: <span className="font-mono font-semibold text-foreground">{formatMachineCode(code)}</span>
                    </span>
                    <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={`Copiar el código ${formatMachineCode(code)}`} onClick={() => void copy(formatMachineCode(code))}>
                        {copied ? <Check className="text-primary" /> : <Copy />}
                    </Button>
                </>
            ) : (
                <span>Sin QR asignado</span>
            )}
        </div>
    );
}
