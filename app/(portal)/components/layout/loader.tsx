// Retardos escalonados: los productos se "reponen" de a uno
const DELAYS = [
    "[animation-delay:0ms]",
    "[animation-delay:120ms]",
    "[animation-delay:240ms]",
    "[animation-delay:360ms]",
    "[animation-delay:480ms]",
    "[animation-delay:600ms]",
    "[animation-delay:720ms]",
    "[animation-delay:840ms]",
    "[animation-delay:960ms]",
];

/**
 * Carga amigable: una exhibidora que se va llenando. Aparece recién a los 200 ms,
 * así las cargas rápidas no parpadean.
 */
export function Loader({ message = "Cargando..." }: { message?: string }) {
    return (
        <div
            role="status"
            className="flex min-h-[60vh] animate-in flex-col items-center justify-center gap-5 fade-in fill-mode-both delay-200 duration-500"
        >
            <div className="w-24 rounded-2xl border border-border/60 bg-card p-2.5 shadow-sm">
                <div className="space-y-2 rounded-xl bg-muted/60 p-2">
                    {[0, 1, 2].map((row) => (
                        <div key={row} className="grid grid-cols-3 gap-1.5 border-b border-border pb-1.5">
                            {[0, 1, 2].map((col) => (
                                <span
                                    key={col}
                                    className={`h-5 animate-pulse rounded-sm bg-primary/70 motion-reduce:animate-none ${DELAYS[row * 3 + col]}`}
                                />
                            ))}
                        </div>
                    ))}
                </div>
                <div className="mx-auto mt-2 h-1.5 w-10 rounded-full bg-muted" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">{message}</p>
        </div>
    );
}
