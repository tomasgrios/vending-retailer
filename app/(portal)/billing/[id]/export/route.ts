import { formatDateTime } from "@/lib/format";
import { getPayout } from "@/services/billingService";

/** La liquidación en CSV, para el contador. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { data: p } = await getPayout(id);
    const number = (value: number) => String(value).replace(".", ",");
    // Separador ";" y BOM: así Excel en español abre columnas y acentos bien
    const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const lines = [
        ["Tipo", "Código", "Fecha", "Máquina", "Importe"],
        ...p.sales.map((s) => ["Venta", s.code, s.date ? formatDateTime(s.date) : "", s.device ?? "", number(s.amount)]),
        ...p.refundLines.map((r) => ["Devolución", r.code, formatDateTime(r.date), "", number(-r.amount)]),
        ["Comisión", "", "", "", number(-p.commission)],
        ["Total a transferir", "", "", "", number(p.net)],
    ];
    const body = "﻿" + lines.map((line) => line.map(cell).join(";")).join("\r\n");
    return new Response(body, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="liquidacion-${p.createdAt.slice(0, 10)}.csv"`,
        },
    });
}
