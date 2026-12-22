import { auth } from "@/auth";
import { CATEGORY_LABEL } from "@/lib/meta";
import { getPlanogram } from "@/services/portalService";

// Comillas para separadores y saltos; el apóstrofo evita que Excel ejecute un texto como fórmula
const cell = (value: string | number) => {
    let text = String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
    return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** Productos y precios de un planograma en CSV (se abre bien en Excel en español). */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    if (!(await auth())) return new Response("Unauthorized", { status: 401 });
    const { id } = await params;
    const response = await getPlanogram(id).catch(() => null);
    if (!response) return new Response("Not found", { status: 404 });
    const p = response.data;

    const lines = [["Producto", "EAN", "Categoría", "Precio", "Habilitado"].join(";")];
    for (const item of p.items) {
        lines.push(
            [item.name, item.ean ?? "", CATEGORY_LABEL[item.category] ?? item.category, String(item.price).replace(".", ","), item.enabled ? "Sí" : "No"].map(cell).join(";"),
        );
    }
    const safeName = p.name.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "planograma";
    return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
        headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": `attachment; filename="planograma-${safeName}.csv"`,
            "Cache-Control": "no-store",
        },
    });
}
