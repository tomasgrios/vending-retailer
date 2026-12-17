import Image from "next/image";
import { Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import type { CatalogItem } from "@/services/portalService";

import { GRID } from "../layout/grids";

/** Productos de un planograma con su precio (se usa en el detalle del vending y del planograma). */
export function CatalogGrid({ items, currency }: { items: CatalogItem[]; currency: string }) {
    if (items.length === 0) {
        return (
            <div className="flex h-28 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                Este planograma todavía no tiene productos.
            </div>
        );
    }

    return (
        <ul className={GRID.catalog}>
            {items.map((item, index) => (
                <li
                    key={item.productId}
                    className="flex flex-col gap-3 rounded-xl border border-border/60 bg-card p-3 shadow-xs transition-all hover:border-border hover:shadow-md"
                >
                    <ProductThumb src={item.imageUrl} name={item.name} priority={index < 4} />
                    <div className="space-y-1">
                        <p className="line-clamp-2 min-h-10 text-sm leading-tight font-medium">
                            {item.name}
                        </p>
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold tabular-nums">
                                {formatCurrency(item.price, currency)}
                            </span>
                            {!item.enabled && (
                                <Badge variant="outline" className={TONES.neutral.badge}>
                                    Inactivo
                                </Badge>
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {CATEGORY_LABEL[item.category]}
                        </p>
                    </div>
                </li>
            ))}
        </ul>
    );
}

/** Foto del producto o un ícono si no tiene. */
export function ProductThumb({
    src,
    name,
    className = "aspect-square w-full",
    priority = false,
}: {
    src: string | null;
    name: string;
    className?: string;
    /** Las primeras fotos de la página se cargan con prioridad (están a la vista) */
    priority?: boolean;
}) {
    return (
        <span
            className={`relative flex items-center justify-center overflow-hidden rounded-lg bg-muted ${className}`}
        >
            {src ? (
                <Image
                    src={src}
                    alt={name}
                    fill
                    priority={priority}
                    // Foto en un bucket público: no pasa por el optimizador de imágenes
                    unoptimized
                    sizes="(max-width: 640px) 50vw, 200px"
                    className="object-contain p-2 mix-blend-multiply dark:mix-blend-normal"
                />
            ) : (
                <Package className="size-8 text-muted-foreground" />
            )}
        </span>
    );
}
