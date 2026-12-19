import { ClipboardCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { formatDateTime, formatDuration } from "@/lib/format";
import { getDevices } from "@/services/portalService";
import { getStockers, getVisits } from "@/services/stockerService";

import { PageHeader } from "../components/layout/page-header";
import { StockerManager } from "./StockerManager";

export default async function Page() {
    const [stockers, visits, devices] = await Promise.all([getStockers(), getVisits(), getDevices()]);

    return (
        <div className="space-y-6">
            <PageHeader icon={ClipboardCheck} title="Repositores" description="Quién repone tus máquinas y cuándo lo hizo." />
            <StockerManager stockers={stockers.data} devices={devices.data.map((d) => ({ id: d.id, name: d.name }))} />

            <Card className="gap-3 p-5">
                <h2 className="font-semibold">Últimas visitas</h2>
                {visits.data.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Todavía no hubo visitas.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {visits.data.map((v) => (
                            <li key={v.id} className="flex gap-3 py-3">
                                {v.photo ? (
                                    <a href={v.photo.url} target="_blank" rel="noreferrer" className="shrink-0">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- enlace firmado que vence */}
                                        <img src={v.photo.url} alt="Cómo quedó" className="size-16 rounded-xl object-cover" />
                                    </a>
                                ) : (
                                    <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted text-center text-[10px] text-muted-foreground">
                                        Sin foto
                                    </span>
                                )}
                                <div className="min-w-0 text-sm">
                                    <p className="font-medium">{v.device ?? "Máquina"} · {v.stocker ?? "Repositor"}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDateTime(v.startedAt)} · {v.opens === 1 ? "1 apertura" : `${v.opens} aperturas`}
                                        {v.units > 0 && ` · cargó ${v.units} u.`}
                                        {v.removed > 0 && ` · retiró ${v.removed} u.`}
                                        {v.finishedAt ? ` · duró ${formatDuration(v.startedAt, v.finishedAt)}` : " · sin terminar"}
                                    </p>
                                    {v.note && <p className="whitespace-pre-wrap text-muted-foreground">{v.note}</p>}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}
