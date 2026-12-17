import { Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import { categoryMeta } from "@/lib/product-categories";
import { TONES } from "@/lib/semantic-colors";
import { getProducts, getProfile } from "@/services/portalService";

import { GRID } from "../components/layout/grids";
import { EmptyState } from "../components/layout/empty-state";
import { PageHeader } from "../components/layout/page-header";
import { ProductThumb } from "../components/catalog/CatalogGrid";
import { ProductCreate, ProductEditButton } from "./components/ProductActions";
import { ProductFilters } from "./components/ProductFilters";

interface SearchParams {
    search?: string;
    category?: string;
    status?: string;
    sort?: string;
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const sp = await searchParams;
    const [products, profile] = await Promise.all([getProducts(sp), getProfile()]);
    const currency = profile.data.currency;
    const filtered = Boolean(sp.search || sp.category || sp.status);

    const price = (min: number | null, max: number | null) =>
        min === null || max === null
            ? "Sin precio"
            : min === max
              ? formatCurrency(min, currency)
              : `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)}`;

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeader
                icon={Package}
                title="Catálogo de productos"
                description="Todo lo que vendés. El precio lo definís en cada planograma."
                action={products.data.length > 0 || filtered ? <ProductCreate /> : undefined}
            />

            {(products.data.length > 0 || filtered) && (
                <Card className="p-4">
                    <ProductFilters />
                </Card>
            )}

            {products.data.length === 0 ? (
                filtered ? (
                    <EmptyState
                        icon={Package}
                        tone="neutral"
                        title="No encontramos productos"
                        description="Probá con otra búsqueda o sacá algún filtro para ver todo tu catálogo."
                    />
                ) : (
                    <EmptyState
                        icon={Package}
                        tone="success"
                        title="Todavía no cargaste ningún producto"
                        description="Sumá tu primer producto con foto y nombre para poder ponerle precio y venderlo en tus máquinas."
                        action={<ProductCreate />}
                    />
                )
            ) : (
                <ul className={GRID.products}>
                    {products.data.map((p, index) => {
                        const category = categoryMeta(p.category);
                        return (
                            <li key={p.id}>
                                <Card className="relative h-full gap-0 rounded-2xl p-0 transition-all hover:shadow-md">
                                    <div className="p-3 pb-0">
                                        <ProductThumb
                                            src={p.imageUrl}
                                            name={p.name}
                                            className="aspect-square w-full rounded-xl"
                                            priority={index < 4}
                                        />
                                    </div>
                                    <div className="absolute top-5 right-5 rounded-full bg-card/90 shadow-sm">
                                        <ProductEditButton product={p} />
                                    </div>
                                    <div className="flex flex-1 flex-col gap-2 p-3">
                                        <div className="space-y-1">
                                            <p className="line-clamp-2 min-h-10 text-sm leading-tight font-semibold">
                                                {p.name}
                                            </p>
                                            <p className="text-base font-semibold tabular-nums">
                                                {price(p.minPrice, p.maxPrice)}
                                            </p>
                                        </div>
                                        <div className="mt-auto flex flex-wrap items-center gap-1.5">
                                            <Badge variant="outline" className={category.badge}>
                                                <category.icon />
                                                {category.label}
                                            </Badge>
                                            {!p.enabled && (
                                                <Badge
                                                    variant="outline"
                                                    className={TONES.danger.badge}
                                                >
                                                    Pausado
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
