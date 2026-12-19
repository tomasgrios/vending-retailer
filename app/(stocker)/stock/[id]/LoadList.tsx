"use client";

import { ImageOff, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { StockProduct } from "@/services/stockerService";

export type Loads = Record<string, number>;

const clamp = (n: number) => Math.min(999, Math.max(0, n));

/** "¿Qué cargaste?": cuántas unidades de cada producto se agregaron en esta visita. */
export function LoadList({ products, loads, onChange }: { products: StockProduct[]; loads: Loads; onChange: (loads: Loads) => void }) {
    const set = (id: string, value: number) => onChange({ ...loads, [id]: clamp(value) });
    const total = Object.values(loads).reduce((sum, n) => sum + n, 0);

    return (
        <div className="space-y-2">
            <div>
                <p className="text-sm font-medium">¿Qué cargaste?</p>
                <p className="text-xs text-muted-foreground">Solo lo que agregaste ahora. {total > 0 && `Van ${total} unidades.`}</p>
            </div>
            <ul className="divide-y divide-border/60">
                {products.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-2">
                        {p.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element -- bucket público
                            <img src={p.imageUrl} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                        ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                                <ImageOff className="size-4 text-muted-foreground" />
                            </span>
                        )}
                        <p className="line-clamp-2 min-w-0 flex-1 text-sm">{p.name}</p>
                        <div className="flex shrink-0 items-center gap-1">
                            <Button size="icon" variant="outline" aria-label={`Quitar ${p.name}`} disabled={!loads[p.id]} onClick={() => set(p.id, (loads[p.id] ?? 0) - 1)}>
                                <Minus />
                            </Button>
                            <Input
                                inputMode="numeric"
                                aria-label={`Cargadas de ${p.name}`}
                                className="w-14 text-center text-base tabular-nums"
                                placeholder="0"
                                value={loads[p.id] || ""}
                                onChange={(e) => set(p.id, Number(e.target.value.replace(/\D/g, "")))}
                            />
                            <Button size="icon" variant="outline" aria-label={`Sumar ${p.name}`} onClick={() => set(p.id, (loads[p.id] ?? 0) + 1)}>
                                <Plus />
                            </Button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
