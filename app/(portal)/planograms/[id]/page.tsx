import Link from "next/link";
import { ArrowLeft, Download, Pencil, Printer } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TONES } from "@/lib/semantic-colors";
import { orNotFound } from "@/services/apiClient";
import { getPlanogram, getProfile } from "@/services/portalService";

import { CatalogGrid } from "../../components/catalog/CatalogGrid";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const [res, profile] = await Promise.all([orNotFound(getPlanogram(id)), getProfile()]);
    const p = res.data;

    return (
        <div className="mb-4 space-y-6">
            <div className="space-y-3">
                <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={
                        <Link href="/planograms">
                            <ArrowLeft />
                            Planogramas
                        </Link>
                    }
                />
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">{p.name}</h1>
                        <p className="text-sm text-muted-foreground">{p.description ?? "Sin descripción"}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" nativeButton={false} render={<a href={`/planograms/${p.id}/export`} download />}>
                            <Download />
                            Exportar CSV
                        </Button>
                        <Button variant="outline" nativeButton={false} render={<a href={`/print/planograms/${p.id}`} target="_blank" rel="noopener noreferrer" />}>
                            <Printer />
                            Imprimir lista
                        </Button>
                        <Button
                            nativeButton={false}
                            render={
                                <Link href={`/planograms/${p.id}/edit`}>
                                    <Pencil />
                                    Editar planograma
                                </Link>
                            }
                        />
                    </div>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Se usa en</CardTitle>
                    <CardDescription>Los vendings que venden este planograma</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                    {p.devices.length === 0 ? (
                        <span className="text-sm text-muted-foreground">
                            Sin vendings asignados.
                        </span>
                    ) : (
                        p.devices.map((d) => (
                            <Link key={d.id} href={`/vendings/${d.id}`}>
                                <Badge variant="outline" className={TONES.info.badge}>
                                    {d.name}
                                </Badge>
                            </Link>
                        ))
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Productos y precios</CardTitle>
                    <CardDescription>
                        {p.items.length} {p.items.length === 1 ? "producto" : "productos"}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <CatalogGrid items={p.items} currency={profile.data.currency} />
                </CardContent>
            </Card>
        </div>
    );
}
