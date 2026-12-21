import { formatCurrency } from "@/lib/format";
import type { Totals } from "@/services/billingService";

/** De lo vendido a lo que te transferimos, línea por línea. */
export function Summary({ totals, commissionPercent, currency }: { totals: Totals; commissionPercent: number; currency: string }) {
    const rows: [string, number][] = [
        [totals.salesCount === 1 ? "1 venta" : `${totals.salesCount} ventas`, totals.gross],
        ["Descuentos a tu cargo", -totals.discounts],
        ["Bonificaciones por reclamos", -totals.forgiven],
        ["Devoluciones", -totals.refunds],
        [`Comisión (${commissionPercent}%)`, -totals.commission],
    ];
    return (
        <dl className="space-y-1.5 text-sm">
            {rows
                .filter(([, value], i) => i === 0 || value !== 0)
                .map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 text-muted-foreground">
                        <dt>{label}</dt>
                        <dd className="tabular-nums">{formatCurrency(value, currency)}</dd>
                    </div>
                ))}
            <div className="flex justify-between gap-3 border-t pt-2 text-lg font-semibold">
                <dt>Te corresponde</dt>
                <dd className="tabular-nums">{formatCurrency(totals.net, currency)}</dd>
            </div>
        </dl>
    );
}
