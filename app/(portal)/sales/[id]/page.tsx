import Link from "next/link";
import { ArrowLeft, ImageOff, Info, Star } from "lucide-react";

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
import { CLAIM_REASON_LABEL, CLAIM_STATUS_META, PAYMENT_STATUS_META, TRANSACTION_STATUS_META } from "@/lib/meta";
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
    const amount = (n: number) => formatCurrency(n, currency);
    const { discount, charged, collected, unpaid, forgiven, refunded } = t.money;
    // [concepto, valor, destacado]: solo aparece lo que aplica a esta venta
    const money: [string, string, boolean?][] = [
        ...(discount > 0 ? ([["Productos", amount(t.total)], ["Descuento", `- ${amount(discount)}`]] as [string, string][]) : []),
        ["Total", amount(charged), true],
        ...(t.status === "completed" && (unpaid > 0 || forgiven > 0) ? ([["Cobrado", amount(collected)]] as [string, string][]) : []),
        ...(unpaid > 0 ? ([["Pendiente de pago", amount(unpaid)]] as [string, string][]) : []),
        ...(forgiven > 0 ? ([["Bonificado por reclamo", amount(forgiven)]] as [string, string][]) : []),
        ...(refunded > 0 ? ([["Devolución", amount(refunded)]] as [string, string][]) : []),
    ];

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
                    <h1 className="text-2xl font-semibold tracking-tight">Venta {t.code}</h1>
                    <Badge variant="outline" className={TONES[status.tone].badge}>
                        {status.label}
                    </Badge>
                    {t.status === "completed" && (
                        <Badge variant="outline" className={TONES[payment.tone].badge}>
                            {payment.label}
                        </Badge>
                    )}
                    {t.refunds.length > 0 && (
                        <Badge variant="outline" className={TONES.info.badge}>
                            Con devolución
                        </Badge>
                    )}
                </div>
            </div>

            {t.status === "pending" && (
                <Alert className={TONES.info.badge}>
                    <Info />
                    <AlertDescription className={TONES.info.text}>
                        Venta en revisión. El cobro se confirma al finalizar.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="min-w-0 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Productos</CardTitle>
                        <CardDescription>Detalle de la compra</CardDescription>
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
                                        <TableCell className="font-medium">
                                            <span className="flex items-center gap-3">
                                                {item.imageUrl ? (
                                                    // eslint-disable-next-line @next/next/no-img-element -- bucket público
                                                    <img src={item.imageUrl} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
                                                ) : (
                                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                                                        <ImageOff className="size-4 text-muted-foreground" />
                                                    </span>
                                                )}
                                                <span className="min-w-0 whitespace-normal">
                                                    {item.name}
                                                    {item.stockNow !== null && (
                                                        <span className="block text-xs font-normal text-muted-foreground">Stock actual: {item.stockNow}</span>
                                                    )}
                                                </span>
                                            </span>
                                        </TableCell>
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
                        <dl className="mt-4 space-y-1.5 border-t pt-4 text-sm">
                            {money.map(([label, value, strong]) => (
                                <div key={label} className={`flex items-center justify-between gap-3 ${strong ? "text-lg font-semibold" : "text-muted-foreground"}`}>
                                    <dt>{label}</dt>
                                    <dd className="tabular-nums">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>

                <div className="h-fit space-y-4">
                {t.customer && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Cliente</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            <p className="font-medium">{t.customer.name}</p>
                            <p className="break-all text-muted-foreground">{t.customer.email}</p>
                        </CardContent>
                    </Card>
                )}
                <Card>
                    <CardHeader>
                        <CardTitle>Detalle</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="space-y-4 text-sm">
                            <div>
                                <dt className="text-xs text-muted-foreground">Número de transacción</dt>
                                <dd className="font-mono text-xs break-all">{t.id}</dd>
                            </div>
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
                                    {t.finalizedAt ? formatDateTime(t.finalizedAt) : "Pendiente"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">Cobro</dt>
                                <dd className="font-medium">{payment.label}</dd>
                            </div>
                            {t.doorSeconds !== null && (
                                <div>
                                    <dt className="text-xs text-muted-foreground">Tiempo de apertura</dt>
                                    <dd className="font-medium">{t.doorSeconds} s</dd>
                                </div>
                            )}
                            {t.returningCustomer !== null && (
                                <div>
                                    <dt className="text-xs text-muted-foreground">Tipo de cliente</dt>
                                    <dd className="font-medium">{t.returningCustomer ? "Recurrente" : "Nuevo"}</dd>
                                </div>
                            )}
                        </dl>
                    </CardContent>
                </Card>

                {t.claim && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex flex-wrap items-center gap-2">
                                Reclamo <span className="font-mono">{t.claim.code}</span>
                                <Badge variant="outline" className={TONES[CLAIM_STATUS_META[t.claim.status].tone].badge}>
                                    {CLAIM_STATUS_META[t.claim.status].label}
                                </Badge>
                            </CardTitle>
                            <CardDescription>
                                {CLAIM_REASON_LABEL[t.claim.reason] ?? t.claim.reason} · {formatDateTime(t.claim.createdAt)}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                )}
                {t.adjustments.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Compra corregida</CardTitle>
                            <CardDescription>Se corrigió después de un reclamo del cliente. Los totales ya reflejan el cambio.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-3 text-sm">
                                {t.adjustments.map((a) => (
                                    <li key={a.createdAt} className="space-y-0.5">
                                        <p>
                                            {a.before.map((b) => `${b.name} ×${b.quantity}`).join(", ")} <span className="text-muted-foreground">→</span>{" "}
                                            {a.after.length ? a.after.map((x) => `${x.name} ×${x.quantity}`).join(", ") : "sin productos"}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDateTime(a.createdAt)} · {a.difference >= 0 ? `${amount(a.difference)} menos` : `${amount(-a.difference)} más`}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
                {t.refunds.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Devoluciones</CardTitle>
                            <CardDescription>Se descuentan de las ventas en la fecha de la devolución.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 text-sm">
                                {t.refunds.map((r) => (
                                    <li key={r.createdAt} className="flex items-center justify-between gap-3">
                                        <span className="text-muted-foreground">{formatDateTime(r.createdAt)} · Vending</span>
                                        <span className="font-semibold tabular-nums">{amount(r.amount)}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
                {t.survey && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Opinión de la compra</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex gap-0.5" role="img" aria-label={`${t.survey.rating} de 5 estrellas`}>
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <Star key={n} className={`size-4 ${n <= t.survey!.rating ? "fill-current text-primary" : "text-muted-foreground"}`} />
                                ))}
                            </div>
                            <p className="text-muted-foreground">
                                {t.survey.foundAll ? "Encontró todo" : t.survey.missing ? `Faltante: ${t.survey.missing}` : "No encontró todo"}
                            </p>
                        </CardContent>
                    </Card>
                )}
                </div>
            </div>
        </div>
    );
}
