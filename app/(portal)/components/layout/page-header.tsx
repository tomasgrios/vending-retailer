import type { LucideIcon } from "lucide-react";

/** Encabezado de página: ícono, título, subtítulo y la acción principal. */
export function PageHeader({
    title,
    description,
    icon: Icon,
    action,
}: {
    title: string;
    description?: React.ReactNode;
    icon?: LucideIcon;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                {Icon && (
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                    </div>
                )}
                <div className="min-w-0 space-y-0.5">
                    <h1 className="text-2xl font-semibold tracking-tight text-balance">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-muted-foreground">{description}</p>
                    )}
                </div>
            </div>
            {/* En el celular la acción ocupa todo el ancho */}
            {action && <div className="shrink-0 *:w-full">{action}</div>}
        </div>
    );
}
