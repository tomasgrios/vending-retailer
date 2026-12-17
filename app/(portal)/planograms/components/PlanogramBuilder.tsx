"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowDownZA,
    ArrowLeft,
    ArrowUpAZ,
    Check,
    PackageCheck,
    Plus,
    RotateCcw,
    Shapes,
    Trash2,
} from "lucide-react";

import { updatePlanogram } from "@/app/actions/portalActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { FilterCombobox, FilterSearch, FilterSort } from "@/components/ui/filters";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/format";
import { PRODUCT_CATEGORIES, categoryMeta } from "@/lib/product-categories";
import { cn } from "@/lib/utils";
import type { PlanogramDetail, PortalProduct } from "@/services/portalService";

import { ProductThumb } from "../../components/catalog/CatalogGrid";

/** Lo mínimo de un producto que necesita el constructor (catálogo e ítems guardados). */
interface BuilderProduct {
    id: string;
    name: string;
    ean: string;
    category: PortalProduct["category"];
    imageUrl: string | null;
}

interface DraftItem {
    product: BuilderProduct;
    priceInput: string;
}

function CategoryLabel({ category }: { category: string }) {
    const { label, icon: Icon, text } = categoryMeta(category);
    return (
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Icon className={cn("size-3", text)} />
            {label}
        </span>
    );
}

export function PlanogramBuilder({
    planogram,
    catalog,
    currency,
    isFiltered,
}: {
    planogram: PlanogramDetail;
    catalog: PortalProduct[];
    currency: string;
    /** Hay filtros (búsqueda, categoría u orden) activos en la URL */
    isFiltered: boolean;
}) {
    const router = useRouter();

    // Estado guardado (para "Volver a lo guardado")
    const savedItems = useMemo<DraftItem[]>(
        () =>
            planogram.items.map((item) => ({
                product: {
                    id: item.productId,
                    name: item.name,
                    ean: item.ean ?? "",
                    category: item.category,
                    imageUrl: item.imageUrl,
                },
                priceInput: item.price.toFixed(2),
            })),
        [planogram],
    );

    const [saving, setSaving] = useState(false);
    const [name, setName] = useState(planogram.name);
    const [description, setDescription] = useState(planogram.description ?? "");
    const [selectedItems, setSelectedItems] = useState<DraftItem[]>(savedItems);

    const selectedIds = useMemo(
        () => new Set(selectedItems.map((item) => item.product.id)),
        [selectedItems],
    );

    const toggleProduct = (product: BuilderProduct) => {
        setSelectedItems((prev) =>
            prev.some((item) => item.product.id === product.id)
                ? prev.filter((item) => item.product.id !== product.id)
                : [...prev, { product, priceInput: "0.00" }],
        );
    };

    const handlePriceChange = (productId: string, raw: string) => {
        // Acepta coma o punto decimal; deja solo dígitos y un separador
        const sanitized = raw.replace(",", ".").replace(/[^0-9.]/g, "");
        const parts = sanitized.split(".");
        const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : sanitized;
        setSelectedItems((prev) =>
            prev.map((i) => (i.product.id === productId ? { ...i, priceInput: clean } : i)),
        );
    };

    const handlePriceBlur = (productId: string) => {
        setSelectedItems((prev) =>
            prev.map((item) => {
                if (item.product.id !== productId) return item;
                const numeric = parseFloat(item.priceInput);
                return {
                    ...item,
                    priceInput: Number.isNaN(numeric) ? "0.00" : Math.max(0, numeric).toFixed(2),
                };
            }),
        );
    };

    const handleReset = () => {
        setName(planogram.name);
        setDescription(planogram.description ?? "");
        setSelectedItems(savedItems);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (saving || !name.trim()) return;

        setSaving(true);
        const result = await updatePlanogram(planogram.id, {
            name: name.trim(),
            description: description.trim(),
            items: selectedItems.map((item, index) => ({
                productId: item.product.id,
                price: parseFloat(item.priceInput) || 0,
                sortOrder: index,
            })),
        });
        setSaving(false);

        if (!result.success) {
            toast.add({ title: "No se pudo guardar el planograma", description: result.error, type: "error" });
            return;
        }

        toast.add({
            title: "Planograma guardado",
            description: `${result.data.name} se actualizó correctamente.`,
            type: "success",
        });
        router.push(`/planograms/${planogram.id}`);
        router.refresh();
    };

    const totalProducts = selectedItems.length;
    const totalValue = selectedItems.reduce((acc, item) => {
        const val = parseFloat(item.priceInput);
        return acc + (Number.isNaN(val) ? 0 : val);
    }, 0);
    const averagePrice = totalProducts > 0 ? totalValue / totalProducts : 0;
    const dirty =
        name !== planogram.name ||
        description !== (planogram.description ?? "") ||
        JSON.stringify(selectedItems.map((i) => [i.product.id, i.priceInput])) !==
            JSON.stringify(savedItems.map((i) => [i.product.id, i.priceInput]));

    return (
        <div className="mx-auto flex w-full flex-col">
            <Button
                variant="ghost"
                size="sm"
                className="mb-4 w-fit gap-1.5 px-2 text-muted-foreground hover:text-foreground"
                nativeButton={false}
                render={
                    <Link href={`/planograms/${planogram.id}`}>
                        <ArrowLeft className="size-4" />
                        Volver al planograma
                    </Link>
                }
            />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* Izquierda: tu catálogo */}
                <Card className="lg:col-span-6">
                    <CardHeader className="space-y-3 pb-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-base">Tu catálogo</CardTitle>
                                <CardDescription>Tocá un producto para agregarlo o quitarlo</CardDescription>
                            </div>
                            <span className="text-xs text-muted-foreground">{catalog.length} productos</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <FilterSearch paramKey="search" placeholder="Nombre, EAN o SKU..." />
                            <FilterCombobox
                                title="Categoría"
                                icon={Shapes}
                                paramKey="category"
                                options={PRODUCT_CATEGORIES.map(({ value, label, icon: Icon, text }) => ({
                                    value,
                                    label,
                                    icon: <Icon className={cn("size-3.5", text)} />,
                                }))}
                            />
                            <FilterSort
                                title="Ordenar por"
                                paramKey="sort"
                                options={[
                                    {
                                        label: "Alfabético (A - Z)",
                                        value: "az",
                                        icon: <ArrowUpAZ className="size-4 text-muted-foreground" />,
                                    },
                                    {
                                        label: "Alfabético (Z - A)",
                                        value: "za",
                                        icon: <ArrowDownZA className="size-4 text-muted-foreground" />,
                                    },
                                ]}
                            />
                        </div>
                    </CardHeader>

                    <CardContent>
                        {catalog.length > 0 ? (
                            <div className="grid max-h-[560px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                                {catalog.map((product) => {
                                    const isAdded = selectedIds.has(product.id);
                                    return (
                                        <button
                                            key={product.id}
                                            type="button"
                                            onClick={() => toggleProduct(product)}
                                            aria-pressed={isAdded}
                                            className={cn(
                                                "group relative flex flex-col justify-between overflow-hidden rounded-lg border text-left transition-all focus-visible:ring-2 focus-visible:outline-none",
                                                isAdded
                                                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                                    : "bg-card hover:border-foreground/30 hover:shadow-xs",
                                            )}
                                        >
                                            <span className="absolute top-2 right-2 z-10">
                                                <span
                                                    className={cn(
                                                        "flex size-6 items-center justify-center rounded-full shadow-xs transition-colors",
                                                        isAdded
                                                            ? "bg-primary text-primary-foreground"
                                                            : "border bg-background/90 text-muted-foreground group-hover:text-foreground",
                                                    )}
                                                >
                                                    {isAdded ? (
                                                        <Check className="size-3.5 stroke-[2.5]" />
                                                    ) : (
                                                        <Plus className="size-3.5" />
                                                    )}
                                                </span>
                                            </span>

                                            <ProductThumb
                                                src={product.imageUrl}
                                                name={product.name}
                                                className="aspect-[4/3] w-full rounded-none"
                                            />

                                            <span className="flex flex-1 flex-col justify-between gap-1 p-2.5">
                                                <CategoryLabel category={product.category} />
                                                <span className="line-clamp-2 text-xs leading-snug font-medium">
                                                    {product.name}
                                                </span>
                                                <span className="font-mono text-[10px] text-muted-foreground">
                                                    {product.ean}
                                                </span>
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex h-48 flex-col items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                                {isFiltered
                                    ? "Ningún producto coincide con los filtros."
                                    : "No tenés productos activos. Creá uno en la sección Productos."}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Derecha: datos y productos del planograma */}
                <Card className="lg:col-span-6">
                    <form onSubmit={handleSave} className="flex h-full flex-col">
                        <CardHeader className="flex flex-row items-start justify-between gap-4 pb-4">
                            <div>
                                <CardTitle className="text-base">Editar planograma</CardTitle>
                                <CardDescription>Productos y precios de este planograma</CardDescription>
                            </div>
                            <Badge variant="secondary" className="gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
                                <PackageCheck className="size-3.5" />
                                {totalProducts} {totalProducts === 1 ? "elegido" : "elegidos"}
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col gap-5">
                            <div className="grid grid-cols-1 gap-4">
                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="builder-name"
                                        className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
                                    >
                                        Nombre
                                    </Label>
                                    <Input
                                        id="builder-name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Ej: Planograma Verano"
                                        required
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <Label
                                        htmlFor="builder-description"
                                        className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
                                    >
                                        Descripción
                                    </Label>
                                    <Textarea
                                        id="builder-description"
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Opcional"
                                    />
                                </div>
                            </div>

                            <div className="max-h-[340px] overflow-y-auto rounded-md border">
                                <Table>
                                    <TableBody>
                                        {selectedItems.length > 0 ? (
                                            selectedItems.map(({ product, priceInput }) => (
                                                <TableRow key={product.id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <ProductThumb
                                                                src={product.imageUrl}
                                                                name={product.name}
                                                                className="size-9 shrink-0 rounded"
                                                            />
                                                            <div className="min-w-0">
                                                                <p className="max-w-36 truncate leading-tight font-medium">
                                                                    {product.name}
                                                                </p>
                                                                <p className="font-mono text-[11px] text-muted-foreground">
                                                                    {product.ean}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="relative ml-auto w-28">
                                                            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-xs text-muted-foreground">
                                                                $
                                                            </span>
                                                            <Input
                                                                type="text"
                                                                inputMode="decimal"
                                                                value={priceInput}
                                                                onFocus={(e) => e.target.select()}
                                                                onChange={(e) => handlePriceChange(product.id, e.target.value)}
                                                                onBlur={() => handlePriceBlur(product.id)}
                                                                aria-label={`Precio de ${product.name}`}
                                                                className="h-8 pl-6 text-right tabular-nums"
                                                            />
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => toggleProduct(product)}
                                                            className="size-8 text-muted-foreground hover:text-destructive"
                                                            aria-label={`Quitar ${product.name}`}
                                                        >
                                                            <Trash2 className="size-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={3}
                                                    className="h-32 text-center text-sm text-muted-foreground"
                                                >
                                                    Elegí productos del catálogo de la izquierda para armar este planograma.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="grid grid-cols-3 divide-x rounded-lg border bg-muted/40 py-3 text-center">
                                <div>
                                    <div className="text-sm font-semibold tabular-nums">{totalProducts}</div>
                                    <div className="text-[11px] text-muted-foreground">Productos</div>
                                </div>
                                <div>
                                    <div className="text-sm font-semibold tabular-nums">
                                        {formatCurrency(averagePrice, currency)}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">Precio promedio</div>
                                </div>
                                <div>
                                    <div className="text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                                        {formatCurrency(totalValue, currency)}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">Suma de precios</div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleReset}
                                    disabled={!dirty}
                                    className="gap-1.5 text-muted-foreground hover:text-foreground"
                                >
                                    <RotateCcw className="size-3.5" />
                                    Volver a lo guardado
                                </Button>

                                <Button type="submit" disabled={saving || !name.trim() || !dirty}>
                                    {saving ? "Guardando..." : "Guardar cambios"}
                                </Button>
                            </div>
                        </CardContent>
                    </form>
                </Card>
            </div>
        </div>
    );
}
