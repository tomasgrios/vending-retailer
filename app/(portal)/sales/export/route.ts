import { auth } from "@/auth";
import { formatDateTime } from "@/lib/format";
import { CLAIM_STATUS_META, PAYMENT_STATUS_META, TRANSACTION_STATUS_META } from "@/lib/meta";
import { periodRange } from "@/lib/period";
import { getTransactions } from "@/services/portalService";

const PAGE = 100;
const MAX_PAGES = 100;

// Comillas para separadores y saltos; el apóstrofo evita que Excel ejecute un texto como fórmula
const cell = (value: string | number) => {
    let text = String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Ventas en CSV, con los mismos filtros que la pantalla. */
export async function GET(request: Request) {
    if (!(await auth())) return new Response("Unauthorized", { status: 401 });

    const params = new URL(request.url).searchParams;
    const query = {
        status: params.get("status") ?? undefined,
        flag: params.get("flag") ?? undefined,
        deviceId: params.get("deviceId") ?? undefined,
        search: params.get("search") ?? undefined,
        sort: params.get("sort") ?? undefined,
        ...periodRange(params.get("period") ?? undefined),
    };

    // Separador ";" y BOM: así Excel en español abre columnas y acentos bien
    const lines = [["Código", "Fecha", "Vending", "Productos", "Unidades", "Total", "Estado", "Pago", "Número de transacción", "Cliente", "Email", "Devuelto", "Fecha devolución", "Reclamo", "Estado del reclamo"].join(";")];
    for (let page = 1; page <= MAX_PAGES; page++) {
        const { data, pagination } = await getTransactions({ ...query, page, limit: PAGE });
        for (const row of data) {
            lines.push(
                [
                    row.code,
                    formatDateTime(row.createdAt),
                    row.device?.name ?? "",
                    row.distinctItems > 1 ? `${row.firstItem} +${row.distinctItems - 1}` : (row.firstItem ?? ""),
                    row.units,
                    String(row.total).replace(".", ","),
                    TRANSACTION_STATUS_META[row.status].label,
                    row.status === "completed" ? PAYMENT_STATUS_META[row.paymentStatus].label : "",
                    row.id,
                    row.customer?.name ?? "",
                    row.customer?.email ?? "",
                    row.refunded ? String(row.refunded).replace(".", ",") : "",
                    row.refundedAt ? formatDateTime(row.refundedAt) : "",
                    row.claim?.code ?? "",
                    row.claim ? CLAIM_STATUS_META[row.claim.status].label : "",
                ]
                    .map(cell)
                    .join(";"),
            );
        }
        if (page >= pagination.totalPages) break;
    }

    const today = new Date().toISOString().slice(0, 10);
    return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="ventas-${today}.csv"`,
            "Cache-Control": "no-store",
        },
    });
}
