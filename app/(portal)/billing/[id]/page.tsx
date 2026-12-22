import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { orNotFound } from "@/services/apiClient";
import { getPayout } from "@/services/billingService";

import { Summary } from "../Summary";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { data: p } = await orNotFound(getPayout(id));
    const currency = p.retailer.currency;

    return (
        <div className="space-y-4">
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/billing" />}>
                <ArrowLeft />
                Liquidaciones
            </Button>
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">Liquidación del {formatDateTime(p.createdAt)}</h1>
                <Badge variant="outline" className={TONES[p.status === "paid" ? "success" : "warning"].badge}>
                    {p.status === "paid" ? "Transferida" : "En proceso"}
                </Badge>
                <Button variant="outline" size="sm" className="ml-auto" nativeButton={false} render={<a href={`/billing/${p.id}/export`} />}>
                    <Download />
                    Descargar
                </Button>
            </div>
            {p.status === "paid" && p.paidAt && (
                <p className="text-sm text-muted-foreground">
                    Transferida el {formatDateTime(p.paidAt)} · comprobante {p.reference}
                </p>
            )}
            <Card className="max-w-md gap-3 p-5">
                <Summary totals={p} commissionPercent={p.commissionPercent} currency={currency} />
            </Card>
            <Card className="gap-2 p-5">
                <h2 className="font-semibold">Qué incluye</h2>
                <ul className="divide-y">
                    {p.sales.map((s) => (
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
                    {p.refundLines.map((r) => (
                        <li key={r.id} className="flex items-center gap-3 py-2 text-sm">
                            <span className="font-mono">{r.code}</span>
                            <span className="text-muted-foreground">Devolución · {formatDateTime(r.date)}</span>
                            <span className="ml-auto tabular-nums">{formatCurrency(-r.amount, currency)}</span>
                        </li>
                    ))}
                </ul>
            </Card>
        </div>
    );
}
