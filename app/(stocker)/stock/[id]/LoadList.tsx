"use client";

import { ImageOff, Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TONES } from "@/lib/semantic-colors";
import type { StockProduct } from "@/services/stockerService";

/** Unidades por producto: positivo = cargadas, negativo = retiradas */
export type Loads = Record<string, number>;

export const clampLoad = (n: number) => Math.min(999, Math.max(-999, n));

export function loadTotals(loads: Loads) {
    const values = Object.values(loads);
    return {
        added: values.filter((n) => n > 0).reduce((sum, n) => sum + n, 0),
        removed: -values.filter((n) => n < 0).reduce((sum, n) => sum + n, 0),
    };
}

/** "¿Qué cargaste?": cuántas unidades de cada producto se agregaron o retiraron en esta visita. */
export function LoadList({ products, loads, onChange }: { products: StockProduct[]; loads: Loads; onChange: (loads: Loads) => void }) {
    const set = (id: string, value: number) => onChange({ ...loads, [id]: clampLoad(value) });
    const { added, removed } = loadTotals(loads);

    return (
        <div className="space-y-2">
            <div>
                <p className="text-sm font-medium">¿Qué cargaste?</p>
                <p className="text-xs text-muted-foreground">
                    Solo lo que moviste ahora. Si retirás vencidos o dañados, bajá de cero con el botón −.
                    {added > 0 && ` Cargaste ${added}.`}
                    {removed > 0 && ` Retiraste ${removed}.`}
                </p>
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
                        <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-sm">{p.name}</p>
                            {(loads[p.id] ?? 0) < 0 && <p className={`text-xs font-medium ${TONES.danger.text}`}>Retirás {-loads[p.id]}</p>}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                            <Button size="icon" variant="outline" aria-label={`Quitar ${p.name}`} onClick={() => set(p.id, (loads[p.id] ?? 0) - 1)}>
                                <Minus />
                            </Button>
                            <Input
                                inputMode="numeric"
                                aria-label={`Cargadas de ${p.name}`}
                                className="w-14 text-center text-base tabular-nums"
                                placeholder="0"
                                value={loads[p.id] || ""}
                                // El teclado numérico no tiene "−": se conserva el signo que puso el botón
                                onChange={(e) => {
                                    const sign = e.target.value.includes("-") ? -1 : 1;
                                    set(p.id, sign * Number(e.target.value.replace(/\D/g, "")));
                                }}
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
