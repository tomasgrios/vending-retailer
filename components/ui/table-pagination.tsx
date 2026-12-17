"use client";

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface TablePaginationProps {
    totalPages: number;
    /** Total de registros. Si se pasa, se muestra "N results". */
    totalItems?: number;
    /** Opciones del selector de filas por página. */
    pageSizeOptions?: number[];
    /** Tamaño de página por defecto cuando no hay `limit` en la URL. */
    defaultPageSize?: number;
    /** Oculta el selector de filas por página. */
    hidePageSize?: boolean;
}

type PageItem = number | "start-ellipsis" | "end-ellipsis";

/** 1 … 4 5 6 … 20 — siempre muestra primera y última página. */
function getPageItems(current: number, total: number): PageItem[] {
    if (total <= 7) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const items: PageItem[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) items.push("start-ellipsis");
    for (let page = start; page <= end; page++) items.push(page);
    if (end < total - 1) items.push("end-ellipsis");

    items.push(total);
    return items;
}

export function TablePagination({
    totalPages,
    totalItems,
    pageSizeOptions = [10, 20, 50],
    defaultPageSize = 10,
    hidePageSize = false,
}: TablePaginationProps) {
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

    const lastPage = Math.max(1, totalPages);
    const currentPage = Math.min(
        Math.max(1, Number(searchParams.get("page")) || 1),
        lastPage,
    );
    const pageSize = Number(searchParams.get("limit")) || defaultPageSize;

    // Mantiene el resto de los filtros intactos
    const createPageURL = (pageNumber: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("page", pageNumber.toString());
        return `${pathname}?${params.toString()}`;
    };

    const handlePageSizeChange = (value: string | null) => {
        if (!value) return;
        const params = new URLSearchParams(searchParams.toString());
        params.set("limit", value);
        params.delete("page"); // vuelve a la primera página
        router.push(`${pathname}?${params.toString()}`);
    };

    const isFirst = currentPage <= 1;
    const isLast = currentPage >= lastPage;
    const disabledClass = "pointer-events-none opacity-50";

    return (
        <div className="flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:justify-between">
            {/* Información */}
            <div className="text-xs text-muted-foreground">
                {totalItems !== undefined && (
                    <>
                        <span className="font-medium text-foreground">
                            {totalItems.toLocaleString("es-AR")}
                        </span>{" "}
                        resultados ·{" "}
                    </>
                )}
                Página{" "}
                <span className="font-medium text-foreground">
                    {currentPage}
                </span>{" "}
                de{" "}
                <span className="font-medium text-foreground">{lastPage}</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:justify-end">
                {/* Filas por página */}
                {!hidePageSize && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="hidden sm:inline">Filas por página</span>
                        <Select
                            value={String(pageSize)}
                            onValueChange={handlePageSizeChange}
                        >
                            <SelectTrigger
                                size="sm"
                                className="w-16"
                                aria-label="Filas por página"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {pageSizeOptions.map((option) => (
                                    <SelectItem
                                        key={option}
                                        value={String(option)}
                                    >
                                        {option}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                )}

                {/* Navegación */}
                <Pagination className="mx-0 w-auto justify-end">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                text="Anterior"
                                href={createPageURL(currentPage - 1)}
                                aria-disabled={isFirst}
                                tabIndex={isFirst ? -1 : undefined}
                                className={isFirst ? disabledClass : ""}
                            />
                        </PaginationItem>

                        {/* Números de página (solo desde sm) */}
                        {getPageItems(currentPage, lastPage).map((item) =>
                            typeof item === "number" ? (
                                <PaginationItem
                                    key={item}
                                    className="hidden sm:block"
                                >
                                    <PaginationLink
                                        href={createPageURL(item)}
                                        isActive={item === currentPage}
                                        aria-label={`Go to page ${item}`}
                                    >
                                        {item}
                                    </PaginationLink>
                                </PaginationItem>
                            ) : (
                                <PaginationItem
                                    key={item}
                                    className="hidden sm:block"
                                >
                                    <PaginationEllipsis />
                                </PaginationItem>
                            ),
                        )}

                        <PaginationItem>
                            <PaginationNext
                                text="Siguiente"
                                href={createPageURL(currentPage + 1)}
                                aria-disabled={isLast}
                                tabIndex={isLast ? -1 : undefined}
                                className={isLast ? disabledClass : ""}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    );
}
