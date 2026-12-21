import { Download, Receipt } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TablePagination } from "@/components/ui/table-pagination";
import { periodRange } from "@/lib/period";
import { getDevices, getOverview, getProfile, getTransactions } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";
import { KpiCards } from "../components/overview/KpiCards";
import { SalesFilters } from "../components/sales/SalesFilters";
import { SalesList } from "../components/sales/SalesList";

const PAGE_SIZES = [10, 20, 50];

interface SearchParams {
    page?: string;
    limit?: string;
    search?: string;
    status?: string;
    flag?: string;
    deviceId?: string;
    period?: string;
    sort?: string;
}

export default async function Page({ searchParams }: { searchParams: Promise<SearchParams> }) {
    const sp = await searchParams;
    const page = Math.max(Number(sp.page) || 1, 1);
    const requested = Number(sp.limit);
    const limit = PAGE_SIZES.includes(requested) ? requested : 20;

    const [transactions, devices, profile, overview] = await Promise.all([
        getTransactions({
            page,
            limit,
            status: sp.status,
            flag: sp.flag,
            deviceId: sp.deviceId,
            search: sp.search,
            sort: sp.sort,
            ...periodRange(sp.period),
        }),
        getDevices(),
        getProfile(),
        getOverview(),
    ]);
    const { data: rows, pagination } = transactions;
    const filtered = Boolean(sp.search || sp.status || sp.flag || sp.deviceId || sp.period);

    const exportQuery = new URLSearchParams(
        Object.entries(sp).filter(([key, value]) => value && key !== "page" && key !== "limit") as [string, string][],
    );

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Receipt}
                title="Tus ventas"
                description="Todo lo que se vendió en tus máquinas."
                action={
                    <Button
                        nativeButton={false}
                        render={<a href={`/sales/export${exportQuery.size ? `?${exportQuery}` : ""}`} download />}
                    >
                        <Download />
                        Exportar CSV
                    </Button>
                }
            />

            <KpiCards data={overview.data} />

            <Card className="p-4">
                <SalesFilters devices={devices.data.map((d) => ({ id: d.id, name: d.name }))} />
            </Card>

            <SalesList
                rows={rows}
                currency={profile.data.currency}
                emptyText={filtered ? "Ninguna venta coincide con los filtros." : "Todavía no hay ventas para mostrar."}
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
    );
}
