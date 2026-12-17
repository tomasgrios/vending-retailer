import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEVICE_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { DeviceStatus, Overview } from "@/services/portalService";

const ORDER: DeviceStatus[] = ["online", "maintenance", "offline", "disabled"];

/** Estado de los vendings: una barra con un tramo por equipo y el detalle por estado. */
export function FleetStatus({ fleet }: { fleet: Overview["fleet"] }) {
    const total = ORDER.reduce((acc, s) => acc + fleet[s], 0);
    // Un bloque por vending (sin estilos inline: el ancho lo da flex-1)
    const blocks = ORDER.flatMap((status) => Array.from({ length: fleet[status] }, () => status));

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Cómo están tus máquinas</CardTitle>
                <CardDescription>
                    {total === 0
                        ? "Todavía no tenés máquinas asignadas."
                        : `${fleet.online} de ${total} funcionando`}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {total > 0 && (
                    <div className="flex gap-1" aria-hidden>
                        {blocks.map((status, i) => (
                            <span
                                key={i}
                                className={cn(
                                    "h-2.5 flex-1 rounded-full",
                                    TONES[DEVICE_STATUS_META[status].tone].dot,
                                )}
                            />
                        ))}
                    </div>
                )}
                <ul className="space-y-2.5">
                    {ORDER.map((status) => {
                        const meta = DEVICE_STATUS_META[status];
                        return (
                            <li key={status} className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                    <span className={cn("size-2 rounded-full", TONES[meta.tone].dot)} />
                                    {meta.label}
                                </span>
                                <span className="font-semibold tabular-nums">{fleet[status]}</span>
                            </li>
                        );
                    })}
                </ul>
            </CardContent>
        </Card>
    );
}
