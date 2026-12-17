"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

interface Nav {
    id: number;
    /** URL desde la que se salió */
    from: string;
    done: boolean;
}

/** Línea fina arriba: responde apenas tocás un link, mientras carga la página. */
export function NavProgress() {
    const pathname = usePathname();
    const search = useSearchParams().toString();
    const current = search ? `${pathname}?${search}` : pathname;
    const [nav, setNav] = useState<Nav | null>(null);

    // Cambió la URL: la navegación terminó
    if (nav && !nav.done && nav.from !== current) setNav({ ...nav, done: true });

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
            if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

            const to = new URL(link.href);
            const here = window.location;
            if (to.origin !== here.origin) return;
            if (to.pathname === here.pathname && to.search === here.search) return;

            const from = new URL(here.href);
            setNav((prev) => ({
                id: (prev?.id ?? 0) + 1,
                from: from.search
                    ? `${from.pathname}?${from.searchParams.toString()}`
                    : from.pathname,
                done: false,
            }));
        };
        // Captura: Next cancela el evento antes de que llegue a document
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, []);

    if (!nav) return null;

    return (
        <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5">
            <div
                key={nav.id}
                className={cn(
                    "h-full rounded-r-full bg-primary transition-[width,opacity] ease-out starting:w-0",
                    nav.done ? "w-full opacity-0 duration-500" : "w-4/5 duration-[6000ms]",
                )}
            />
        </div>
    );
}
