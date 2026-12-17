import Image from "next/image";
import Link from "next/link";
import { ChevronRight, LayoutGrid } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { TONES } from "@/lib/semantic-colors";
import { getPlanograms } from "@/services/portalService";

import { GRID } from "../components/layout/grids";
import { EmptyState } from "../components/layout/empty-state";
import { PageHeader } from "../components/layout/page-header";
import { PlanogramCreate } from "./components/PlanogramCreate";

export default async function Page() {
    const { data: planograms } = await getPlanograms();

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeader
                icon={LayoutGrid}
                title="Planogramas"
                description="Qué productos vende cada máquina y a qué precio."
                action={planograms.length > 0 ? <PlanogramCreate /> : undefined}
            />

            {planograms.length === 0 ? (
                <EmptyState
                    icon={LayoutGrid}
                    tone="violet"
                    title="Todavía no armaste ningún planograma"
                    description="Un planograma es la lista de productos con sus precios que después asignás a tus máquinas. Armá el primero."
                    action={<PlanogramCreate />}
                />
            ) : (
                <ul className={GRID.planograms}>
                    {planograms.map((p) => (
                        <li key={p.id}>
                            <Link href={`/planograms/${p.id}`} className="group block h-full">
                                <Card className="h-full gap-4 rounded-2xl p-5 transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
                                    {/* Mosaico con las fotos de sus productos */}
                                    <div className="relative grid grid-cols-4 gap-2 rounded-xl bg-muted/60 p-2">
                                        {Array.from({ length: 4 }, (_, i) => {
                                            const src = p.previewImages?.[i];
                                            return (
                                                <span
                                                    key={i}
                                                    className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-card"
                                                >
                                                    {src ? (
                                                        <Image
                                                            src={src}
                                                            alt=""
                                                            fill
                                                            unoptimized
                                                            sizes="90px"
                                                            className="object-contain p-1"
                                                        />
                                                    ) : (
                                                        <LayoutGrid className="size-4 text-muted-foreground/40" />
                                                    )}
                                                </span>
                                            );
                                        })}
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-xs font-medium text-primary">
                                            {p.itemsCount}{" "}
                                            {p.itemsCount === 1 ? "producto" : "productos"}
                                        </p>
                                        <p className="text-xl font-semibold">{p.name}</p>
                                        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                                            {p.description ?? "Sin descripción"}
                                        </p>
                                    </div>
                                    <div className="flex items-end justify-between gap-2 border-t pt-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {p.devices.length === 0 ? (
                                                <span className="text-xs text-muted-foreground">
                                                    Todavía no lo usa ninguna máquina
                                                </span>
                                            ) : (
                                                p.devices.map((d) => (
                                                    <Badge
                                                        key={d.id}
                                                        variant="outline"
                                                        className={TONES.info.badge}
                                                    >
                                                        {d.name}
                                                    </Badge>
                                                ))
                                            )}
                                        </div>
                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                                    </div>
                                </Card>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
