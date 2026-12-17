import type { LucideIcon } from "lucide-react";

import { TONES, type Tone } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";

/** Sección sin datos: ícono amigable, qué se puede hacer ahí y una acción clara. */
export function EmptyState({
    icon: Icon,
    title,
    description,
    tone = "info",
    action,
}: {
    icon: LucideIcon;
    title: string;
    description: string;
    tone?: Tone;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-card px-6 py-12 text-center shadow-xs sm:py-16">
            <div
                className={cn(
                    "flex size-20 items-center justify-center rounded-full bg-muted",
                )}
            >
                <Icon className={cn("size-9", TONES[tone].text)} />
            </div>
            <div className="space-y-1">
                <p className="text-lg font-semibold">{title}</p>
                <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
        </div>
    );
}
