import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { PAYMENT_STATUS_META, TRANSACTION_STATUS_META } from "@/lib/meta";
import { TONES } from "@/lib/semantic-colors";
import { cn } from "@/lib/utils";
import type { TransactionRow } from "@/services/portalService";

/** Detalle corto de lo vendido: "Coca Cola 200ml" o "Coca Cola 200ml +2". */
const itemsLabel = (row: TransactionRow) =>
    row.firstItem
        ? row.distinctItems > 1
            ? `${row.firstItem} +${row.distinctItems - 1}`
            : row.firstItem
        : "—";

/** Tabla de ventas, común al Resumen, a la pantalla de Ventas y al detalle de cada vending. */
export function SalesTable({
    rows,
    currency,
    showDevice = true,
    emptyText = "Sin ventas.",
}: {
    rows: TransactionRow[];
    currency: string;
    showDevice?: boolean;
    emptyText?: string;
}) {
    if (rows.length === 0) {
        return (
            <div className="flex h-28 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
                {emptyText}
            </div>
        );
    }

    return (
        <>
        {/* Celular: una tarjeta por venta, sin tabla que haya que arrastrar */}
        <ul className="space-y-2 md:hidden">
            {rows.map((row) => {
                const status = TRANSACTION_STATUS_META[row.status];
                return (
                    <li key={row.id}>
                        <Link
                            href={`/sales/${row.id}`}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card p-3 shadow-xs active:bg-muted"
                        >
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-medium">
                                    {itemsLabel(row)}
                                </span>
                                <span className="block truncate text-xs text-muted-foreground">
                                    {row.code}
                                    {showDevice && row.device ? ` · ${row.device.name}` : ""}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {formatDateTime(row.createdAt)}
                                </span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1.5">
                                <span
                                    className={cn(
                                        "font-semibold tabular-nums",
                                        row.status !== "completed" && "text-muted-foreground",
                                    )}
                                >
                                    {formatCurrency(row.total, currency)}
                                </span>
                                <Badge variant="outline" className={TONES[status.tone].badge}>
                                    {status.label}
                                </Badge>
                            </span>
                        </Link>
                    </li>
                );
            })}
        </ul>

        <div className="hidden md:block">
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Código</TableHead>
                    {showDevice && <TableHead>Vending</TableHead>}
                    <TableHead>Productos</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {rows.map((row) => {
                    const status = TRANSACTION_STATUS_META[row.status];
                    const payment = PAYMENT_STATUS_META[row.paymentStatus];
                    // Solo lo completado es plata cobrada; el resto se muestra atenuado
                    const counts = row.status === "completed";
                    return (
                        <TableRow key={row.id}>
                            <TableCell className="font-medium tabular-nums">
                                <Link href={`/sales/${row.id}`} className="hover:underline">
                                    {row.code}
                                </Link>
                            </TableCell>
                            {showDevice && (
                                <TableCell>
                                    {row.device ? (
                                        <Link
                                            href={`/vendings/${row.device.id}`}
                                            className="hover:underline"
                                        >
                                            {row.device.name}
                                        </Link>
                                    ) : (
                                        "—"
                                    )}
                                </TableCell>
                            )}
                            <TableCell className="max-w-48 truncate text-muted-foreground">
                                {itemsLabel(row)}
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-muted-foreground">
                                {formatDateTime(row.createdAt)}
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-wrap gap-1.5">
                                    <Badge variant="outline" className={TONES[status.tone].badge}>
                                        {status.label}
                                    </Badge>
                                    {row.status === "completed" && (
                                        <Badge variant="outline" className={TONES[payment.tone].badge}>
                                            {payment.label}
                                        </Badge>
                                    )}
                                    {row.corrected && (
                                        <Badge variant="outline" className={TONES.violet.badge} title={row.correction ?? undefined}>Corregida</Badge>
                                    )}
                                    {Boolean(row.refunded) && (
                                        <Badge variant="outline" className={TONES.info.badge}>
                                            Con devolución
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell
                                className={cn(
                                    "text-right font-medium tabular-nums",
                                    !counts && "text-muted-foreground",
                                )}
                            >
                                {formatCurrency(row.total, currency)}
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
        </div>
        </>
    );
}
