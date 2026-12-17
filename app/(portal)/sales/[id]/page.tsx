import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
import { orNotFound } from "@/services/apiClient";
import { getProfile, getTransaction } from "@/services/portalService";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [res, profile] = await Promise.all([orNotFound(getTransaction(id)), getProfile()]);
    const t = res.data;
    const currency = profile.data.currency;
    const status = TRANSACTION_STATUS_META[t.status];
    const payment = PAYMENT_STATUS_META[t.paymentStatus];

    return (
        <div className="mb-4 space-y-6">
            <div className="space-y-3">
                <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={
                        <Link href="/sales">
                            <ArrowLeft />
                            Ventas
                        </Link>
                    }
                />
                <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-semibold tracking-tight">Venta #{t.number}</h1>
                    <Badge variant="outline" className={TONES[status.tone].badge}>
                        {status.label}
                    </Badge>
                    {t.status === "completed" && (
                        <Badge variant="outline" className={TONES[payment.tone].badge}>
                            {payment.label}
                        </Badge>
                    )}
                </div>
            </div>

            {t.status === "pending" && (
                <Alert className={TONES.info.badge}>
                    <Info />
                    <AlertDescription className={TONES.info.text}>
                        Esta venta todavía se está procesando. Se confirma (y se cobra) cuando
                        termina la revisión.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="min-w-0 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Productos</CardTitle>
                        <CardDescription>Lo que se llevó el cliente</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Producto</TableHead>
                                    <TableHead className="text-right">Cant.</TableHead>
                                    <TableHead className="text-right">Precio</TableHead>
                                    <TableHead className="text-right">Subtotal</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {t.items.map((item, i) => (
                                    <TableRow key={`${item.name}-${i}`}>
                                        <TableCell className="font-medium">{item.name}</TableCell>
                                        <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatCurrency(item.unitPrice, currency)}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatCurrency(item.subtotal, currency)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="mt-4 flex items-center justify-between border-t pt-4 text-lg font-semibold">
                            <span>Total</span>
                            <span className="tabular-nums">{formatCurrency(t.total, currency)}</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="h-fit">
                    <CardHeader>
                        <CardTitle>Detalle</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="space-y-4 text-sm">
                            <div>
                                <dt className="text-xs text-muted-foreground">Vending</dt>
                                <dd className="font-medium">
                                    {t.device ? (
                                        <Link href={`/vendings/${t.device.id}`} className="hover:underline">
                                            {t.device.name}
                                        </Link>
                                    ) : (
                                        "—"
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Fecha</dt>
                                <dd className="font-medium">{formatDateTime(t.createdAt)}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Confirmada</dt>
                                <dd className="font-medium">
                                    {t.finalizedAt ? formatDateTime(t.finalizedAt) : "Todavía no"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Cobro</dt>
                                <dd className="font-medium">{payment.label}</dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
