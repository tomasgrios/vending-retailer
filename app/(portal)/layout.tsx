import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";

import { auth } from "@/auth";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getProfile } from "@/services/portalService";
import { getThreads } from "@/services/supportService";

import { Header } from "./components/layout/header";
import { MobileNav } from "./components/layout/mobile-nav";
import { NavProgress } from "./components/layout/nav-progress";
import { AppSidebar } from "./components/layout/sidebar";

export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await auth();
    const profile = await getProfile()
        .then((r) => r.data)
        .catch((error) => {
            // La redirección por sesión vencida sigue su curso
            unstable_rethrow(error);
            return null;
        });
    const unread = await getThreads()
        .then((r) => r.data.unread)
        .catch((error) => {
            unstable_rethrow(error);
            return 0;
        });
    const retailer = profile ?? session?.retailer ?? { id: "", name: "Mi comercio", logoUrl: null };

    return (
        <SidebarProvider
            className="bg-canvas"
            // Colapsado el menú es una columna ancha para botones cómodos de tocar
            style={{ "--sidebar-width": "17rem", "--sidebar-width-icon": "5rem" } as React.CSSProperties}
        >
            <Suspense fallback={null}>
                <NavProgress />
            </Suspense>
            <AppSidebar
                retailer={retailer}
                variant="floating"
                collapsible="icon"
            />
            <SidebarInset className="min-w-0 bg-transparent">
                <Header retailer={retailer} unread={unread} />
                <div className="w-full p-4 pb-24 md:p-6">
                    {children}
                </div>
                <MobileNav />
            </SidebarInset>
        </SidebarProvider>
    );
}
