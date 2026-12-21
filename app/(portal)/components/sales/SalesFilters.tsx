"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Boxes, CalendarArrowDown, CalendarArrowUp, CircleDot, FunnelX, MessageSquareWarning, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FilterCombobox, FilterPeriod, FilterSearch, FilterSort } from "@/components/ui/filters";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TRANSACTION_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

/** Filtros de ventas: todo vive en la URL (se pueden compartir y recargar). */
export function SalesFilters({ devices }: { devices: { id: string; name: string }[] }) {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    // Hay filtros activos si existe cualquier parámetro distinto de "page" y "limit"
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    params.delete("limit");
    const hasActiveFilters = params.toString().length > 0;

    return (
        <div className="flex flex-wrap items-center gap-2">
            <FilterSearch paramKey="search" placeholder="Código, nombre o email..." />

            <FilterCombobox
                title="Estado"
                icon={CircleDot}
                paramKey="status"
                options={Object.entries(TRANSACTION_STATUS_META).map(([value, meta]) => ({
                    value,
                    label: meta.label,
                    icon: <span className={cn("size-2 rounded-full", TONES[meta.tone].dot)} />,
                }))}
            />

            <FilterCombobox
                title="Vending"
                icon={Boxes}
                paramKey="deviceId"
                options={devices.map((d) => ({ value: d.id, label: d.name }))}
            />

            <FilterCombobox
                title="Reclamos"
                icon={MessageSquareWarning}
                paramKey="flag"
                options={[
                    { value: "claimed", label: "Con reclamo", icon: <MessageSquareWarning className={cn("size-3.5", TONES.violet.text)} /> },
                    { value: "refunded", label: "Con devolución", icon: <Undo2 className={cn("size-3.5", TONES.info.text)} /> },
                ]}
            />

            <FilterPeriod />

            <FilterSort
                title="Ordenar por"
                paramKey="sort"
                options={[
                    {
                        label: "Más recientes primero",
                        value: "newest",
                        icon: <CalendarArrowDown className="size-4 text-muted-foreground" />,
                    },
                    {
                        label: "Más antiguas primero",
                        value: "oldest",
                        icon: <CalendarArrowUp className="size-4 text-muted-foreground" />,
                    },
                ]}
            />

            <ClearFilters pathname={pathname} active={hasActiveFilters} />
        </div>
    );
}

/** Botón redondo "limpiar filtros" (deshabilitado si no hay nada que limpiar). */
export function ClearFilters({ pathname, active }: { pathname: string; active: boolean }) {
    return (
        <Tooltip>
            <TooltipTrigger
                render={
                    <Button
                        variant="outline"
                        size="icon"
                        className="ml-auto rounded-full"
                        disabled={!active}
                        nativeButton={false}
                        aria-label="Limpiar filtros"
                        render={
                            <Link
                                href={pathname}
                                aria-disabled={!active}
                                tabIndex={!active ? -1 : undefined}
                                className={!active ? "pointer-events-none opacity-50" : ""}
                            />
                        }
                    >
                        <FunnelX />
                    </Button>
                }
            />
            <TooltipContent>
                <p>Limpiar filtros</p>
            </TooltipContent>
        </Tooltip>
    );
}
