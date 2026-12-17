import { Receipt } from "lucide-react";

import { Card } from "@/components/ui/card";
import { TablePagination } from "@/components/ui/table-pagination";
import { periodRange } from "@/lib/period";
import { getDevices, getProfile, getTransactions } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";
import { SalesFilters } from "../components/sales/SalesFilters";
import { SalesTable } from "../components/sales/SalesTable";

const PAGE_SIZES = [10, 20, 50];

interface SearchParams {
    page?: string;
    limit?: string;
    search?: string;
    status?: string;
    deviceId?: string;
    period?: string;
    sort?: string;
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const sp = await searchParams;
    const page = Math.max(Number(sp.page) || 1, 1);
    const requested = Number(sp.limit);
    const limit = PAGE_SIZES.includes(requested) ? requested : 20;

    const [transactions, devices, profile] = await Promise.all([
        getTransactions({
            page,
            limit,
            status: sp.status,
            deviceId: sp.deviceId,
            search: sp.search,
            sort: sp.sort,
            ...periodRange(sp.period),
        }),
        getDevices(),
        getProfile(),
    ]);
    const { data: rows, pagination } = transactions;
    const filtered = Boolean(sp.search || sp.status || sp.deviceId || sp.period);

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Receipt}
                title="Tus ventas"
                description="Todo lo que se vendió en tus máquinas."
            />

            <Card className="gap-0 py-0 [--card-spacing:initial]">
                <div className="border-b p-4">
                    <SalesFilters devices={devices.data.map((d) => ({ id: d.id, name: d.name }))} />
                </div>
                <div className="space-y-4 p-4">
                    <SalesTable
                        rows={rows}
                        currency={profile.data.currency}
                        emptyText={
                            filtered
                                ? "Ninguna venta coincide con los filtros."
                                : "Todavía no hay ventas para mostrar."
                        }
                    />
                    {pagination.total > 0 && (
                        <TablePagination
                            totalPages={pagination.totalPages}
                            totalItems={pagination.total}
                            pageSizeOptions={PAGE_SIZES}
                            defaultPageSize={20}
                        />
                    )}
                </div>
            </Card>
        </div>
    );
}
