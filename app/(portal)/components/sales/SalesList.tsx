import Link from "next/link";
import { Boxes, ChevronRight, CircleCheck, CircleX, Clock, Receipt, type LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/format";
import { PAYMENT_STATUS_META, TRANSACTION_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { TransactionRow, TransactionStatus } from "@/services/portalService";

const STATUS_ICON: Record<TransactionStatus, LucideIcon> = {
    completed: CircleCheck,
    pending: Clock,
    cancelled: CircleX,
    failed: CircleX,
};

const hour = new Intl.DateTimeFormat("es-AR", {
    timeZone: "America/Argentina/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
});

const itemsLabel = (row: TransactionRow) =>
    row.firstItem
        ? row.distinctItems > 1
            ? `${row.firstItem} +${row.distinctItems - 1}`
            : row.firstItem
        : "Sin productos";

/** Ventas agrupadas por día, en el orden en que llegan del servidor. */
export function SalesList({
    rows,
    currency,
    emptyText,
}: {
    rows: TransactionRow[];
    currency: string;
    emptyText: string;
}) {
    if (rows.length === 0) {
        return (
            <Card className="items-center gap-3 p-10 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-muted">
                    <Receipt className="size-6 text-muted-foreground" />
                </span>
                <p className="text-sm text-muted-foreground">{emptyText}</p>
            </Card>
        );
    }

    const days: { day: string; rows: TransactionRow[] }[] = [];
    for (const row of rows) {
        const day = formatDate(row.createdAt);
        const last = days[days.length - 1];
        if (last?.day === day) last.rows.push(row);
        else days.push({ day, rows: [row] });
    }

    return (
        <div className="space-y-6">
            {days.map((group) => (
                <section key={group.day} className="space-y-2">
                    <div className="flex items-center gap-3">
                        <h2 className="text-sm font-semibold">{group.day}</h2>
                        <span className="h-px flex-1 bg-border" />
                        <span className="text-xs text-muted-foreground">
                            {group.rows.length === 1 ? "1 compra" : `${group.rows.length} compras`}
                        </span>
                    </div>
                    <ul className="space-y-2">
                        {group.rows.map((row) => {
                            const status = TRANSACTION_STATUS_META[row.status];
                            const payment = PAYMENT_STATUS_META[row.paymentStatus];
                            const Icon = STATUS_ICON[row.status];
                            return (
                                <li key={row.id}>
                                    <Link
                                        href={`/sales/${row.id}`}
                                        className="group flex items-center gap-3 rounded-2xl border border-border/60 bg-card p-3 shadow-xs transition-all hover:border-primary/40 hover:shadow-md sm:gap-4 sm:p-4"
                                    >
                                        <span
                                            className={cn(
                                                "flex size-11 shrink-0 items-center justify-center rounded-xl border",
                                                TONES[status.tone].box,
                                            )}
                                        >
                                            <Icon className={cn("size-5", TONES[status.tone].text)} />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-semibold">{itemsLabel(row)}</span>
                                            <span className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                                                <span className="tabular-nums">{hour.format(new Date(row.createdAt))} h</span>
                                                <span>{row.code}</span>
                                                {row.customer && <span className="truncate">{row.customer.name}</span>}
                                                {row.device && (
                                                    <span className="flex items-center gap-1">
                                                        <Boxes className="size-3" />
                                                        {row.device.name}
                                                    </span>
                                                )}
                                                <span>{row.units === 1 ? "1 unidad" : `${row.units} unidades`}</span>
                                            </span>
                                        </span>
                                        {(row.hasClaim || row.unpaid || row.corrected || Boolean(row.refunded)) && (
                                            <span className="flex shrink-0 flex-col items-end gap-1">
                                                {row.hasClaim && (
                                                    <Badge variant="outline" className={TONES.violet.badge}>
                                                        {row.claim ? `Reclamo ${row.claim.code}` : "Reclamo"}
                                                    </Badge>
                                                )}
                                                {row.corrected && (
                                                    <Badge variant="outline" className={TONES.violet.badge} title={row.correction ?? undefined}>Corregida</Badge>
                                                )}
                                                {Boolean(row.refunded) && (
                                                    <Badge variant="outline" className={TONES.info.badge}>
                                                        Devuelto {formatCurrency(row.refunded!, currency)}
                                                    </Badge>
                                                )}
                                                {row.unpaid && (
                                                    <Badge variant="outline" className={TONES.warning.badge}>
                                                        Pago pendiente
                                                    </Badge>
                                                )}
                                            </span>
                                        )}
                                        <span className="flex shrink-0 flex-col items-end gap-1">
                                            <span
                                                className={cn(
                                                    "text-base font-bold tabular-nums",
                                                    row.status !== "completed" && "text-muted-foreground",
                                                )}
                                            >
                                                {formatCurrency(row.total, currency)}
                                            </span>
                                            <Badge
                                                variant="outline"
                                                className={TONES[row.status === "completed" ? payment.tone : status.tone].badge}
                                            >
                                                {row.status === "completed" ? payment.label : status.label}
                                            </Badge>
                                        </span>
                                        <ChevronRight className="hidden size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 sm:block" />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
}
