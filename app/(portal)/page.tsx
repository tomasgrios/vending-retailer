import { Sparkles } from "lucide-react";

import { auth } from "@/auth";
import { getDevices, getOverview, getSeries } from "@/services/portalService";

import { AttentionBanner } from "./components/overview/AttentionBanner";
import { ActivityHeatmap } from "./components/overview/ActivityHeatmap";
import { FleetStatus } from "./components/overview/FleetStatus";
import { Insights } from "./components/overview/Insights";
import { KpiCards } from "./components/overview/KpiCards";
import { TopDevices, TopProducts } from "./components/overview/Rankings";
import { RecentSales } from "./components/overview/RecentSales";
import { SalesChart } from "./components/overview/SalesChart";
import { PageHeader } from "./components/layout/page-header";

export default async function Home() {
    const [session, overview, series, devices] = await Promise.all([
        auth(),
        getOverview(),
        getSeries("7d"),
        getDevices(),
    ]);
    const data = overview.data;
    const name = session?.retailer?.name;

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeader
                icon={Sparkles}
                title={name ?? "Resumen"}
                description="Así viene tu negocio hoy."
            />

            <AttentionBanner data={data} lowStock={devices.data.filter((d) => d.lowStock > 0).length} />

            <KpiCards data={data} />

            <Insights data={data} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                <div className="min-w-0 xl:col-span-2">
                    <SalesChart initial={series.data} />
                </div>
                <FleetStatus fleet={data.fleet} />
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <TopProducts data={data} />
                <TopDevices data={data} />
            </div>

            <ActivityHeatmap heatmap={data.heatmap} />

            <RecentSales data={data} />
        </div>
    );
}
