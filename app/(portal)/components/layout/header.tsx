"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeft, MessagesSquare } from "lucide-react";

import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";

const SECTIONS: Record<string, string> = {
    vendings: "Tus máquinas",
    sales: "Ventas",
    map: "Mapa",
    restock: "Reposición",
    stockers: "Repositores",
    feedback: "Opiniones",
    products: "Productos",
    planograms: "Planogramas",
    settings: "Configuración",
    billing: "Liquidaciones",
    support: "Soporte",
};

const noopSubscribe = () => () => {};

function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 6) return "Buenas noches";
    if (hour < 13) return "Buen día";
    if (hour < 20) return "Buenas tardes";
    return "Buenas noches";
}

/** Saludo según la hora del navegador; en el servidor un "Hola" neutro (evita desfasar el HTML). */
function useGreeting() {
    return React.useSyncExternalStore(noopSubscribe, getGreeting, () => "Hola");
}

function getToday() {
    const text = new Intl.DateTimeFormat("es-AR", {
        weekday: "long",
        day: "numeric",
        month: "long",
    }).format(new Date());
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function useToday() {
    return React.useSyncExternalStore(noopSubscribe, getToday, () => "");
}

export function Header({
    retailer,
    unread,
}: {
    /** Respuestas de soporte sin leer */
    unread: number;
    retailer: { name: string; logoUrl: string | null };
}) {
    const pathname = usePathname();
    const { data: session } = useSession();
    const greeting = useGreeting();
    const today = useToday();

    const segments = pathname.split("/").filter(Boolean);
    const firstName = session?.user?.name?.trim().split(" ")[0] ?? "";
    // En una página de detalle (/vendings/123) aparece "volver" a la lista
    const parent = segments.length >= 2 ? "/" + segments[0] : null;
    const parentLabel = SECTIONS[segments[0]] ?? "Inicio";

    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center gap-3 bg-canvas px-4 md:px-6">
            {/* En el celular no hay sidebar: la marca del comercio va a la izquierda */}
            {!parent && (
                <Link
                    href="/"
                    aria-label="Ir al resumen"
                    className="shrink-0 md:hidden"
                >
                    {retailer.logoUrl ? (
                        <Image
                            src={retailer.logoUrl}
                            alt={`Logo de ${retailer.name}`}
                            width={36}
                            height={36}
                            unoptimized
                            className="size-9 rounded-xl border bg-background object-cover"
                        />
                    ) : (
                        <span className="flex size-9 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground uppercase">
                            {retailer.name.trim().charAt(0)}
                        </span>
                    )}
                </Link>
            )}

            {parent ? (
                <Link
                    href={parent}
                    className="group flex items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-2 text-sm font-medium shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
                >
                    <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:-translate-x-0.5">
                        <ChevronLeft className="size-4" />
                    </span>
                    Volver a {parentLabel}
                </Link>
            ) : (
                <div className="min-w-0 leading-tight">
                    <p className="truncate text-base font-semibold tracking-tight">
                        {greeting}
                        {firstName && <span className="text-primary">, {firstName}</span>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {today || retailer.name}
                    </p>
                </div>
            )}

            <div className="ml-auto flex items-center gap-1 rounded-full border bg-card p-1 shadow-xs">
                <Link href="/support" aria-label={unread > 0 ? `Soporte: ${unread} sin leer` : "Soporte"} className="relative flex size-8 items-center justify-center rounded-full hover:bg-muted">
                    <MessagesSquare className="size-4" />
                    {unread > 0 && <span className="absolute top-1 right-1 size-2 rounded-full bg-primary" />}
                </Link>
                <ThemeToggle />
                <UserMenu retailerName={retailer.name} />
            </div>
        </header>
    );
}
