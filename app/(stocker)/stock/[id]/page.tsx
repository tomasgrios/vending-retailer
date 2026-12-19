import Link from "next/link";
import { ChevronLeft, ImageOff } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { orNotFound } from "@/services/apiClient";
import { getStockDevice } from "@/services/stockerService";

import { VisitPanel } from "./VisitPanel";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { data: device } = await orNotFound(getStockDevice(id));
    const asked = [...device.asked.missing.map((t) => `Faltó: ${t}`), ...device.asked.wished.map((t) => `Piden: ${t}`)];

    return (
        <>
            <Link href="/stock" className="inline-flex items-center gap-1 text-sm text-primary">
                <ChevronLeft className="size-4" />
                Tus máquinas
            </Link>
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">{device.name}</h1>
                {device.description && <p className="text-sm text-muted-foreground">{device.description}</p>}
            </div>

            <VisitPanel deviceId={device.id} visit={device.visit} products={device.planogram?.products ?? []} />

            {device.photo && (
                <Card className="gap-2 p-4">
                    <h2 className="text-sm font-semibold">Cómo quedó el {formatDate(device.photo.uploadedAt)}</h2>
                    {/* eslint-disable-next-line @next/next/no-img-element -- enlace firmado que vence */}
                    <img src={device.photo.url} alt="Última reposición" className="w-full rounded-xl" />
                </Card>
            )}

            <Card className="gap-3 p-4">
                <h2 className="text-sm font-semibold">Qué va adentro</h2>
                {device.planogram ? (
                    <ul className="grid grid-cols-3 gap-3">
                        {device.planogram.products.map((p) => (
                            <li key={p.id} className="space-y-1 text-center">
                                {p.imageUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element -- bucket público
                                    <img src={p.imageUrl} alt="" className="aspect-square w-full rounded-xl object-cover" />
                                ) : (
                                    <span className="flex aspect-square items-center justify-center rounded-xl bg-muted">
                                        <ImageOff className="size-5 text-muted-foreground" />
                                    </span>
                                )}
                                <p className="line-clamp-2 text-xs">{p.name}</p>
                                {p.quantity !== null && (
                                    <p className={`text-xs font-medium tabular-nums ${TONES[p.quantity === 0 ? "danger" : p.low ? "warning" : "success"].text}`}>
                                        {p.quantity === 0 ? "Agotado" : `Quedan ${p.quantity}`}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">Esta máquina no tiene planograma.</p>
                )}
            </Card>

            {asked.length > 0 && (
                <Card className="gap-2 p-4">
                    <h2 className="text-sm font-semibold">Lo que piden los clientes</h2>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                        {asked.map((text, i) => (
                            <li key={i}>{text}</li>
                        ))}
                    </ul>
                </Card>
            )}
        </>
    );
}
