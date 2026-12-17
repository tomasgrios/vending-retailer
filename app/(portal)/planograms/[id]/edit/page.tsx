import { orNotFound } from "@/services/apiClient";
import { getPlanogram, getProducts, getProfile } from "@/services/portalService";

import { PlanogramBuilder } from "../../components/PlanogramBuilder";

interface SearchParams {
    search?: string;
    category?: string;
    sort?: string;
}

export default async function Page({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<SearchParams>;
}) {
    const [{ id }, sp] = await Promise.all([params, searchParams]);

    // El catálogo del constructor son los productos activos, con los filtros de la URL
    const [planogram, catalog, profile] = await Promise.all([
        orNotFound(getPlanogram(id)),
        getProducts({ ...sp, status: "enabled" }),
        getProfile(),
    ]);

    return (
        <div className="mb-4 space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">Editar planograma</h1>
                <p className="text-sm text-muted-foreground">
                    Elegí qué productos vende y a qué precio. Los cambios se aplican a todos los
                    vendings que usan este planograma.
                </p>
            </div>
            <PlanogramBuilder
                planogram={planogram.data}
                catalog={catalog.data}
                currency={profile.data.currency}
                isFiltered={Boolean(sp.search || sp.category)}
            />
        </div>
    );
}
