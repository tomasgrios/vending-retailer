import { notFound } from "next/navigation";

import { auth } from "@/auth";
import { formatCurrency, formatDate } from "@/lib/format";
import { CATEGORY_LABEL } from "@/lib/meta";
import { getPlanogram, getProfile } from "@/services/portalService";

import { PrintButton } from "./PrintButton";

/*
Lista de un planograma para llevar impresa (por ejemplo, para hacer las compras): un casillero para
tildar, el producto, el código de barras y el precio, y una columna en blanco para anotar cuánto comprar.
Siempre en claro, para que se imprima bien aunque el portal esté en modo oscuro.
*/
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [res, profile, session] = await Promise.all([getPlanogram(id).catch(() => null), getProfile(), auth()]);
    if (!res) notFound();
    const p = res.data;
    const rows = [...p.items].sort((a, b) => (CATEGORY_LABEL[a.category] ?? "").localeCompare(CATEGORY_LABEL[b.category] ?? "") || a.name.localeCompare(b.name));

    return (
        <div className="min-h-screen bg-white p-6 text-black print:p-0">
            <div className="mx-auto max-w-3xl space-y-4">
                <div className="flex items-start justify-between gap-4 print:hidden">
                    <p className="text-sm text-neutral-600">Vista para imprimir. Si no ves el diálogo de impresión, tocá el botón.</p>
                    <PrintButton auto />
                </div>

                <header className="border-b border-black pb-2">
                    <h1 className="text-xl font-bold">{p.name}</h1>
                    <p className="text-sm text-neutral-700">
                        {session?.retailer?.name ? `${session.retailer.name} · ` : ""}
                        {rows.length} {rows.length === 1 ? "producto" : "productos"} · {formatDate(new Date())}
                    </p>
                </header>

                <table className="w-full border-collapse text-sm">
                    <thead>
                        <tr className="border-b border-black text-left">
                            <th className="w-8 py-1.5" aria-label="Tildar" />
                            <th className="py-1.5">Producto</th>
                            <th className="py-1.5">Código de barras</th>
                            <th className="py-1.5 text-right">Precio</th>
                            <th className="w-28 py-1.5 pl-4 text-right">Comprar</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((item, i) => (
                            <tr key={item.productId} className="break-inside-avoid border-b border-neutral-300">
                                <td className="py-2">
                                    <span className="block size-4 border border-black" />
                                </td>
                                <td className="py-2">
                                    <span className="font-medium">{item.name}</span>
                                    {(i === 0 || rows[i - 1].category !== item.category) && (
                                        <span className="ml-2 text-xs text-neutral-600">{CATEGORY_LABEL[item.category] ?? item.category}</span>
                                    )}
                                </td>
                                <td className="py-2 font-mono text-xs">{item.ean ?? ""}</td>
                                <td className="py-2 text-right tabular-nums">{formatCurrency(item.price, profile.data.currency)}</td>
                                <td className="py-2 pl-4">
                                    <span className="block h-5 border-b border-neutral-500" />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
