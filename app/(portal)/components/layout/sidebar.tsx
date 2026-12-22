"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Boxes,
    ChartColumn,
    ChartNoAxesCombined,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    LayoutGrid,
    MapPinned,
    MessageSquareHeart,
    MessagesSquare,
    Package,
    Receipt,
    Route,
    Settings,    Wallet,
    type LucideIcon,
} from "lucide-react";

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";

interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
}

const GROUPS: { label: string; items: NavItem[] }[] = [
    {
        label: "General",
        items: [
            { title: "Resumen", href: "/", icon: ChartNoAxesCombined },
            { title: "Analítica", href: "/analytics", icon: ChartColumn },
            { title: "Soporte", href: "/support", icon: MessagesSquare },
        ],
    },
    {
        label: "Tu negocio",
        items: [
            { title: "Tus máquinas", href: "/vendings", icon: Boxes },
            { title: "Ventas", href: "/sales", icon: Receipt },
            { title: "Liquidaciones", href: "/billing", icon: Wallet },
            { title: "Mapa", href: "/map", icon: MapPinned },
            { title: "Reposición", href: "/restock", icon: Route },
            { title: "Repositores", href: "/stockers", icon: ClipboardCheck },
            { title: "Opiniones", href: "/feedback", icon: MessageSquareHeart },
        ],
    },
    {
        label: "Catálogo",
        items: [
            { title: "Productos", href: "/products", icon: Package },
            { title: "Planogramas", href: "/planograms", icon: LayoutGrid },
        ],
    },
];

/**
 * Botón de navegación: grande y fácil de tocar. El activo va relleno con el color
 * de la marca. Colapsado queda un cuadrado centrado (el base de shadcn lo deja de 32px
 * con altura 48px, por eso se veía deforme).
 */
const ITEM_CLASS =
    "h-12 gap-3 rounded-2xl px-3.5 text-[15px] font-medium text-sidebar-foreground/80 " +
    "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-12! " +
    "group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! " +
    "group-data-[collapsible=icon]:[&>span]:hidden [&_svg]:size-5!";
const ACTIVE_CLASS =
    "bg-primary! text-primary-foreground! font-semibold shadow-md shadow-primary/25";

export function AppSidebar({
    retailer,
    ...props
}: React.ComponentProps<typeof Sidebar> & {
    retailer: { name: string; logoUrl: string | null };
}) {
    const pathname = usePathname();
    const { state, toggleSidebar } = useSidebar();
    const collapsed = state === "collapsed";

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

    return (
        <Sidebar {...props} className="z-40">
            <button
                type="button"
                onClick={toggleSidebar}
                aria-label={collapsed ? "Mostrar menú" : "Achicar menú"}
                title={collapsed ? "Mostrar menú" : "Achicar menú"}
                className="absolute top-10 -right-1.5 z-50 hidden size-7 cursor-pointer items-center justify-center rounded-full border border-sidebar-border bg-card text-muted-foreground shadow-md transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground md:flex"
            >
                {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
            </button>
            <SidebarHeader className="p-3 group-data-[collapsible=icon]:px-2">
                {/* El portal está centrado en UN retailer: su marca encabeza todo */}
                <Link
                    href="/"
                    aria-label="Ir al resumen"
                    className="flex items-center gap-3 rounded-2xl bg-linear-to-br from-primary/15 via-primary/5 to-transparent p-3 ring-1 ring-primary/20 transition-colors hover:ring-primary/40 group-data-[collapsible=icon]:size-12 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:self-center group-data-[collapsible=icon]:bg-none group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:ring-0"
                >
                    {retailer.logoUrl ? (
                        <Image
                            src={retailer.logoUrl}
                            alt={`Logo de ${retailer.name}`}
                            width={44}
                            height={44}
                            // Logo en un bucket público: no pasa por el optimizador
                            unoptimized
                            className="size-11 shrink-0 rounded-xl border bg-background object-cover shadow-xs"
                        />
                    ) : (
                        // Sin logo cargado: su inicial
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground uppercase shadow-md shadow-primary/25">
                            {retailer.name.trim().charAt(0)}
                        </div>
                    )}
                    <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="truncate text-sm font-semibold">{retailer.name}</span>
                        <span className="truncate text-xs text-muted-foreground">Tu comercio</span>
                    </div>
                </Link>
            </SidebarHeader>

            <SidebarContent className="px-1">
                {GROUPS.map((group) => (
                    <SidebarGroup key={group.label}>
                        <SidebarGroupLabel className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                            {group.label}
                        </SidebarGroupLabel>
                        <SidebarMenu className="gap-1">
                            {group.items.map(({ title, href, icon: Icon }) => {
                                const active = isActive(href);
                                return (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton
                                            size="lg"
                                            className={`${ITEM_CLASS} ${active ? ACTIVE_CLASS : ""}`}
                                            isActive={active}
                                            render={<Link href={href} />}
                                            tooltip={title}
                                        >
                                            <Icon />
                                            <span>{title}</span>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                );
                            })}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="gap-1 p-3 group-data-[collapsible=icon]:px-2">
                <SidebarMenu className="gap-1">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            className={`${ITEM_CLASS} ${isActive("/settings") ? ACTIVE_CLASS : ""}`}
                            isActive={isActive("/settings")}
                            render={<Link href="/settings" />}
                            tooltip="Configuración"
                        >
                            <Settings />
                            <span>Configuración</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
