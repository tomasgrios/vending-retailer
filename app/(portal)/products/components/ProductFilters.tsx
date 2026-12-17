"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { ArrowDownZA, ArrowUpAZ, CircleDot, Shapes } from "lucide-react";

import { FilterCombobox, FilterSearch, FilterSort } from "@/components/ui/filters";
import { PRODUCT_CATEGORIES } from "@/lib/product-categories";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

import { ClearFilters } from "../../components/sales/SalesFilters";

/** Filtros del catálogo: buscador, categoría, estado y orden (todo en la URL). */
export function ProductFilters() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    const hasActiveFilters = params.toString().length > 0;

    return (
        <div className="flex flex-wrap items-center gap-2">
            <FilterSearch paramKey="search" placeholder="Buscar por nombre, EAN o SKU..." />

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

            <FilterCombobox
                title="Estado"
                icon={CircleDot}
                paramKey="status"
                options={[
                    {
                        value: "enabled",
                        label: "Activos",
                        icon: <span className={cn("size-2 rounded-full", TONES.success.dot)} />,
                    },
                    {
                        value: "disabled",
                        label: "Inactivos",
                        icon: <span className={cn("size-2 rounded-full", TONES.neutral.dot)} />,
                    },
                ]}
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

            <ClearFilters pathname={pathname} active={hasActiveFilters} />
        </div>
    );
}
