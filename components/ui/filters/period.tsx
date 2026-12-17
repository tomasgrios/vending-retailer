"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarRange } from "lucide-react";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { PERIODS } from "@/lib/period";

/** Atajos de período ("Hoy", "Últimos 7 días"...) atados a la URL (`?period=`). */
export function FilterPeriod({ paramKey = "period" }: { paramKey?: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const current = searchParams.get(paramKey) ?? "all";
    const label = PERIODS.find((p) => p.value === current)?.label;

    const handleChange = (value: string | null) => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("page"); // un filtro nuevo vuelve a la primera página
        if (!value || value === "all") params.delete(paramKey);
        else params.set(paramKey, value);

        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    return (
        <Select value={current} onValueChange={handleChange}>
            <SelectTrigger className="w-auto min-w-44 bg-input/50" aria-label="Período">
                <CalendarRange className="size-4 text-muted-foreground" />
                <SelectValue>{label ?? "Todo el período"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">Todo el período</SelectItem>
                {PERIODS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                        {p.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
