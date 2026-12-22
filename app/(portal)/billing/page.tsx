import Link from "next/link";
import { ChevronRight, Wallet } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { getBilling } from "@/services/billingService";

import { PageHeader } from "../components/layout/page-header";
import { Summary } from "./Summary";

export default async function Page() {
    const { data } = await getBilling();
    const currency = data.retailer.currency;

    return (
        <div className="space-y-6">
            <PageHeader icon={Wallet} title="Liquidaciones" description="Lo que te corresponde de tus ventas y lo que ya te transferimos." />

            <div className="grid gap-4 lg:grid-cols-2">
                <Card className="gap-3 p-5">
                    <h2 className="font-semibold">Próxima liquidación</h2>
                    <Summary totals={data.pending} commissionPercent={data.terms.commissionPercent} currency={currency} />
                    {data.awaitingCustomer > 0 && (
                        <p className="text-xs text-muted-foreground">
                            Pendiente de cobro: {formatCurrency(data.awaitingCustomer, currency)}. Se incluye cuando se cobre.
                        </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                        {data.terms.discountsPaidBy === "platform"
                            ? "Los descuentos y beneficios de la app los paga Vending: no se te restan."
                            : "Los descuentos y beneficios de la app corren por tu cuenta."}
                    </p>
                </Card>

                <Card className="gap-2 p-5">
                    <h2 className="font-semibold">Anteriores</h2>
                    {data.payouts.length === 0 && <p className="text-sm text-muted-foreground">Sin liquidaciones.</p>}
                    <ul className="divide-y">
                        {data.payouts.map((p) => (
                            <li key={p.id}>
                                <Link href={`/billing/${p.id}`} className="flex items-center gap-3 py-3 text-sm">
                                    <span>{formatDateTime(p.createdAt)}</span>
                                    <span className="ml-auto font-semibold tabular-nums">{formatCurrency(p.net, currency)}</span>
                                    <Badge variant="outline" className={TONES[p.status === "paid" ? "success" : "warning"].badge}>
                                        {p.status === "paid" ? "Transferida" : "En proceso"}
                                    </Badge>
                                    <ChevronRight className="size-4 text-muted-foreground" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {data.sales.length > 0 && (
                <Card className="gap-2 p-5">
                    <h2 className="font-semibold">Ventas incluidas en la próxima</h2>
                    <ul className="divide-y">
                        {data.sales.map((s) => (
                            <li key={s.id}>
                                <Link href={`/sales/${s.id}`} className="flex items-center gap-3 py-2 text-sm">
                                    <span className="font-mono">{s.code}</span>
                                    <span className="truncate text-muted-foreground">
                                        {s.device}
                                        {s.date && ` · ${formatDateTime(s.date)}`}
                                    </span>
                                    {s.corrected && <Badge variant="outline" className={TONES.violet.badge}>Corregida</Badge>}
                                    <span className="ml-auto tabular-nums">{formatCurrency(s.amount, currency)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Card>
            )}
        </div>
    );
}
