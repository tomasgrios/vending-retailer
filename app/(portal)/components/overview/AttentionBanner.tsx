import Link from "next/link";
import { CircleCheck, Hourglass, PackageOpen, Wrench, WifiOff, type LucideIcon } from "lucide-react";

import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { Overview } from "@/services/portalService";

interface Item {
    icon: LucideIcon;
    tone: Tone;
    title: string;
    text: string;
    href: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Lo primero que tiene que saber el comercio: ¿hay algo para hacer? */
export function AttentionBanner({ data, lowStock }: { data: Overview; lowStock: number }) {
    const { fleet, kpis } = data;
    const items: Item[] = [];

    if (fleet.offline > 0) {
        items.push({
            icon: WifiOff,
            tone: "danger",
            title: plural(fleet.offline, "máquina sin conexión", "máquinas sin conexión"),
            text: "Revisá que esté enchufada y con internet.",
            href: "/vendings",
        });
    }
    if (fleet.maintenance > 0) {
        items.push({
            icon: Wrench,
            tone: "info",
            title: plural(fleet.maintenance, "máquina en mantenimiento", "máquinas en mantenimiento"),
            text: "Vuelve a vender cuando termine.",
            href: "/vendings",
        });
    }
    if (lowStock > 0) {
        items.push({
            icon: PackageOpen,
            tone: "warning",
            title: plural(lowStock, "máquina para reponer", "máquinas para reponer"),
            text: "Hay productos en el mínimo o agotados.",
            href: "/vendings",
        });
    }
    if (kpis.pending > 0) {
        items.push({
            icon: Hourglass,
            tone: "warning",
            title: plural(kpis.pending, "compra en proceso", "compras en proceso"),
            text: "Se confirman solas al terminar de procesarse.",
            href: "/sales?status=pending",
        });
    }

    if (items.length === 0) {
        if (kpis.devices.total === 0) return null;
        return (
            <div
                className={cn(
                    "flex items-center gap-3 rounded-2xl border p-4 text-sm font-medium",
                    TONES.success.badge,
                )}
            >
                <CircleCheck className="size-5 shrink-0" />
                Todo en orden: tus máquinas están funcionando.
            </div>
        );
    }

    return (
        <ul className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
            {items.map(({ icon: Icon, tone, title, text, href }) => (
                <li key={title}>
                    <Link
                        href={href}
                        className="flex h-full items-center gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-xs transition-all hover:border-border hover:shadow-md"
                    >
                        <span
                            className={cn(
                                "flex size-11 shrink-0 items-center justify-center rounded-xl border",
                                TONES[tone].box,
                            )}
                        >
                            <Icon className={cn("size-5", TONES[tone].text)} />
                        </span>
                        <span className="min-w-0">
                            <span className="block font-semibold">{title}</span>
                            <span className="block text-sm text-muted-foreground">{text}</span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
