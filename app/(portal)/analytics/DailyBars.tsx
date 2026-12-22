import { formatCurrency } from "@/lib/format";

const dayMonth = new Intl.DateTimeFormat("es-AR", { timeZone: "UTC", day: "numeric", month: "short" });
const label = (day: string) => dayMonth.format(new Date(`${day}T12:00:00Z`)).replace(".", "");

/* Ventas netas de cada día (lo vendido menos lo devuelto ese día). El alto de cada barra es relativo al mejor día. */
export function DailyBars({ daily, currency }: { daily: { day: string; sales: number; refunds: number; orders: number }[]; currency: string }) {
    const nets = daily.map((d) => Math.max(0, d.sales - d.refunds));
    const max = Math.max(...nets, 1);
    const STEP = 10;
    return (
        <div className="space-y-2">
            {/* Barras en SVG: la altura va como atributo, sin estilos en línea */}
            <svg viewBox={`0 0 ${daily.length * STEP} 100`} preserveAspectRatio="none" role="img" aria-label="Ventas netas por día" className="h-48 w-full">
                {daily.map((d, i) => {
                    const height = nets[i] > 0 ? Math.max((nets[i] / max) * 100, 2) : 0;
                    return (
                        <rect key={d.day} x={i * STEP + 1} y={100 - height} width={STEP - 2} height={height} rx={1} className="fill-primary/80 transition-colors hover:fill-primary">
                            <title>
                                {`${label(d.day)}: ${formatCurrency(d.sales - d.refunds, currency)} · ${d.orders} ${d.orders === 1 ? "compra" : "compras"}${d.refunds > 0 ? ` · devuelto ${formatCurrency(d.refunds, currency)}` : ""}`}
                            </title>
                        </rect>
                    );
                })}
            </svg>
            <div className="flex justify-between text-xs text-muted-foreground">
                <span>{label(daily[0].day)}</span>
                <span>Mejor día: {formatCurrency(nets.every((n) => n === 0) ? 0 : max, currency)}</span>
                <span>{label(daily[daily.length - 1].day)}</span>
            </div>
        </div>
    );
}
