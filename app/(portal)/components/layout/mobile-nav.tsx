"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Boxes, House, LayoutGrid, Package, Receipt } from "lucide-react";

import { cn } from "@/lib/utils";

const ITEMS = [
    { label: "Inicio", href: "/", icon: House },
    { label: "Máquinas", href: "/vendings", icon: Boxes },
    { label: "Ventas", href: "/sales", icon: Receipt },
    { label: "Productos", href: "/products", icon: Package },
    { label: "Planogramas", href: "/planograms", icon: LayoutGrid },
];

/** Barra inferior para el celular: todo a un toque del pulgar. */
export function MobileNav() {
    const pathname = usePathname();

    return (
        <nav
            aria-label="Navegación principal"
            className="fixed inset-x-3 bottom-3 z-40 rounded-3xl border bg-background/90 shadow-lg shadow-black/10 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            <ul className="grid grid-cols-5">
                {ITEMS.map(({ label, href, icon: Icon }) => {
                    const active =
                        href === "/" ? pathname === "/" : pathname.startsWith(href);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium",
                                    active ? "text-primary" : "text-muted-foreground",
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex h-8 w-14 items-center justify-center rounded-full transition-all",
                                        active && "bg-primary text-primary-foreground shadow-md shadow-primary/30",
                                    )}
                                >
                                    <Icon className="size-5" />
                                </span>
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
