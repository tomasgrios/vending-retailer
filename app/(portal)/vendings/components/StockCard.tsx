"use client";

import { useState, useTransition } from "react";
import { ImageOff, Pencil } from "lucide-react";

import { updateStock } from "@/app/actions/portalActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { TONES } from "@/lib/semantic-colors";
import type { StockItem } from "@/services/portalService";

type Draft = Record<string, { quantity: string; minQuantity: string; idealQuantity: string }>;

const badge = (item: StockItem) => {
    if (item.quantity === null) return { tone: TONES.neutral, label: "Sin cargar" };
    if (item.quantity === 0) return { tone: TONES.danger, label: "Agotado" };
    return { tone: item.low ? TONES.warning : TONES.success, label: `${item.quantity} u.` };
};

/** Lo que debería haber en la máquina. El comercio lo corrige cuando cuenta a mano. */
export function StockCard({ deviceId, items }: { deviceId: string; items: StockItem[] }) {
    const [draft, setDraft] = useState<Draft | null>(null);
    const [pending, startTransition] = useTransition();

    const edit = () =>
        setDraft(
            Object.fromEntries(
                items.map((i) => [
                    i.productId,
                    { quantity: String(i.quantity ?? ""), minQuantity: String(i.minQuantity), idealQuantity: String(i.idealQuantity ?? "") },
                ]),
            ),
        );

    const save = () => {
        if (!draft) return;
        // Vacío en un producto que nunca se cargó: sigue sin seguimiento
        const changed = items
            .filter((i) => draft[i.productId].quantity !== "")
            .map((i) => ({
                productId: i.productId,
                quantity: Number(draft[i.productId].quantity),
                minQuantity: Number(draft[i.productId].minQuantity),
                idealQuantity: draft[i.productId].idealQuantity === "" ? null : Number(draft[i.productId].idealQuantity),
            }));
        startTransition(async () => {
            const result = await updateStock(deviceId, changed);
            if (!result.success) {
                toast.add({ title: "No se pudo", description: result.error, type: "error" });
                return;
            }
            toast.add({ title: "Stock actualizado", type: "success" });
            setDraft(null);
        });
    };

    const set = (id: string, key: "quantity" | "minQuantity" | "idealQuantity", value: string) =>
        setDraft((d) => d && { ...d, [id]: { ...d[id], [key]: value.replace(/\D/g, "").slice(0, 3) } });

    return (
        <Card>
            <CardHeader>
                <CardTitle>Stock</CardTitle>
                <CardDescription>
                    {draft
                        ? "Poné lo que hay, cuándo avisarte y cuántas querés que queden al reponer (ideal)."
                        : "Sube con cada reposición y baja con cada venta confirmada."}
                </CardDescription>
                {!draft && (
                    <CardAction>
                        <Button variant="outline" size="sm" onClick={edit}>
                            <Pencil />
                            Ajustar
                        </Button>
                    </CardAction>
                )}
            </CardHeader>
            <CardContent className="space-y-4">
                <ul className="divide-y divide-border/60">
                    {items.map((item) => {
                        const status = badge(item);
                        return (
                            <li key={item.productId} className="flex flex-wrap items-center gap-3 py-2.5">
                                {item.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- bucket público
                                    <img src={item.imageUrl} alt="" className="size-10 rounded-lg object-cover" />
                                ) : (
                                    <span className="flex size-10 items-center justify-center rounded-lg bg-muted">
                                        <ImageOff className="size-4 text-muted-foreground" />
                                    </span>
                                )}
                                <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
                                {draft ? (
                                    <span className="flex flex-wrap items-center justify-end gap-2 text-xs text-muted-foreground">
                                        Hay
                                        <Input
                                            inputMode="numeric"
                                            aria-label={`Unidades de ${item.name}`}
                                            className="w-16 text-center tabular-nums"
                                            value={draft[item.productId].quantity}
                                            onChange={(e) => set(item.productId, "quantity", e.target.value)}
                                        />
                                        Avisar en
                                        <Input
                                            inputMode="numeric"
                                            aria-label={`Mínimo de ${item.name}`}
                                            className="w-16 text-center tabular-nums"
                                            value={draft[item.productId].minQuantity}
                                            onChange={(e) => set(item.productId, "minQuantity", e.target.value)}
                                        />
                                        Ideal
                                        <Input
                                            inputMode="numeric"
                                            aria-label={`Cantidad ideal de ${item.name}`}
                                            className="w-16 text-center tabular-nums"
                                            value={draft[item.productId].idealQuantity}
                                            onChange={(e) => set(item.productId, "idealQuantity", e.target.value)}
                                        />
                                    </span>
                                ) : (
                                    <Badge variant="outline" className={status.tone.badge}>
                                        {status.label}
                                    </Badge>
                                )}
                            </li>
                        );
                    })}
                </ul>
                {draft && (
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" disabled={pending} onClick={() => setDraft(null)}>
                            Cancelar
                        </Button>
                        <Button disabled={pending} onClick={save}>
                            Guardar
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
