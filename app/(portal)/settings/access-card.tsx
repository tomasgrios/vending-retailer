"use client";

import { useState, useTransition } from "react";
import { Trash2, UserPlus, Users } from "lucide-react";

import { addAdmin, removeAdmin } from "@/app/actions/accessActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { TONES } from "@/lib/semantic-colors";
import type { PortalAccess } from "@/services/portalService";

/** Quién entra al portal: el dueño y los administradores que sume. */
export function AccessCard({ access }: { access: PortalAccess }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    // Quitar a alguien pide un segundo toque
    const [confirming, setConfirming] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    const run = (call: () => Promise<{ success: boolean; error?: string }>, done: string, after?: () => void) =>
        startTransition(async () => {
            const result = await call();
            if (!result.success) {
                toast.add({ title: "No se pudo", description: result.error, type: "error" });
                return;
            }
            toast.add({ title: done, type: "success" });
            after?.();
        });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="size-4 text-primary" />
                    Acceso
                </CardTitle>
                <CardDescription>
                    {access.isOwner
                        ? "Cada persona entra con su cuenta de Google. Solo vos podés sumar o quitar administradores."
                        : "Solo el dueño puede sumar o quitar administradores."}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <ul className="divide-y divide-border/60">
                    <li className="flex items-center justify-between gap-2 py-2">
                        <p className="min-w-0 truncate text-sm font-medium">{access.owner ?? "—"}</p>
                        <Badge variant="outline" className={TONES.violet.badge}>
                            Dueño
                        </Badge>
                    </li>
                    {access.admins.map((admin) => (
                        <li key={admin.id} className="flex items-center justify-between gap-2 py-2">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{admin.name}</p>
                                <p className="truncate text-xs text-muted-foreground">{admin.email}</p>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                                <Badge variant="outline" className={TONES.info.badge}>
                                    Admin
                                </Badge>
                                {access.isOwner && (
                                    <Button
                                        size={confirming === admin.id ? "sm" : "icon-sm"}
                                        variant={confirming === admin.id ? "destructive" : "ghost"}
                                        aria-label={`Quitar a ${admin.name}`}
                                        disabled={pending}
                                        onClick={() =>
                                            confirming === admin.id
                                                ? run(() => removeAdmin(admin.id), "Acceso quitado", () => setConfirming(null))
                                                : setConfirming(admin.id)
                                        }
                                    >
                                        {confirming === admin.id ? "Quitar" : <Trash2 />}
                                    </Button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>

                {access.isOwner && (
                    <form
                        className="space-y-2 border-t border-border pt-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            run(() => addAdmin({ name, email }), "Administrador sumado", () => {
                                setName("");
                                setEmail("");
                            });
                        }}
                    >
                        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" maxLength={120} />
                        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email de Google" />
                        <Button type="submit" className="w-full" disabled={pending || !name.trim() || !email.trim()}>
                            <UserPlus />
                            Sumar administrador
                        </Button>
                    </form>
                )}
            </CardContent>
        </Card>
    );
}
