import Image from "next/image";
import { Download, Settings, Store } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getProfile, getTelegram } from "@/services/portalService";

import { PageHeader } from "../components/layout/page-header";
import { InstallApp } from "./install-app";
import { PushCard } from "./push-card";
import { TelegramCard } from "./telegram-card";
import { ThemePicker } from "./theme-picker";

const dash = (value: string | null) => value || "—";

export default async function Page() {
    const [{ data: p }, telegram] = await Promise.all([getProfile(), getTelegram()]);

    const rows: [string, string][] = [
        ["Dirección", dash(p.address)],
        ["Email de contacto", dash(p.publicEmail)],
        ["Teléfono", dash(p.phone)],
        ["Sitio web", dash(p.website)],
        ["Moneda", p.currency],
        ["País", dash(p.country)],
    ];

    return (
        <div className="space-y-6">
            <PageHeader
                icon={Settings}
                title="Configuración"
                description="Los datos de tu comercio, tus avisos y la apariencia del portal."
            />

            {/* Lo principal a la izquierda; lo secundario en una columna al costado */}
            <div className="grid items-start gap-4 lg:grid-cols-3">
                <div className="space-y-4 lg:col-span-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Tu comercio</CardTitle>
                        <CardDescription>
                            Para cambiar estos datos, contactá a tu ejecutivo de cuenta en Vending.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-4">
                            {p.logoUrl ? (
                                <Image
                                    src={p.logoUrl}
                                    alt={`Logo de ${p.name}`}
                                    width={56}
                                    height={56}
                                    // Logo en un bucket público: no pasa por el optimizador
                                    unoptimized
                                    className="size-14 rounded-xl border bg-background object-cover"
                                />
                            ) : (
                                <div className="flex size-14 items-center justify-center rounded-xl border bg-muted">
                                    <Store className="size-6 text-muted-foreground" />
                                </div>
                            )}
                            <div>
                                <p className="text-lg font-semibold">{p.name}</p>
                                <p className="text-sm text-muted-foreground">
                                    {p.counts.devices} vendings · {p.counts.products} productos ·{" "}
                                    {p.counts.planograms} planogramas
                                </p>
                            </div>
                        </div>

                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {rows.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-xs text-muted-foreground">{label}</dt>
                                    <dd className="text-sm font-medium break-words">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>

                    <PushCard />
                    <TelegramCard initial={telegram.data} />
                </div>

                <div className="space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Acceso</CardTitle>
                        <CardDescription>
                            Solo esta cuenta de Google puede entrar al portal de tu comercio.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm font-medium">{dash(p.accessEmail)}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Download className="size-4 text-primary" />
                            Instalar en tu celular
                        </CardTitle>
                        <CardDescription>
                            Abrilo como una app, desde el ícono en tu pantalla de inicio.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <InstallApp />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Apariencia</CardTitle>
                        <CardDescription>Elegí cómo querés ver el portal.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ThemePicker />
                    </CardContent>
                </Card>
                </div>
            </div>
        </div>
    );
}
