"use client";

import { useState, useTransition } from "react";
import { UserPlus } from "lucide-react";

import { createStocker, updateStocker } from "@/app/actions/stockerActions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { TONES } from "@/lib/semantic-colors";
import type { Stocker } from "@/services/stockerService";

type Device = { id: string; name: string };

function DevicePicker({ devices, selected, onChange }: { devices: Device[]; selected: string[]; onChange: (ids: string[]) => void }) {
    const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
    return (
        <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={() => onChange(selected.length === devices.length ? [] : devices.map((d) => d.id))}>
                {selected.length === devices.length ? "Quitar todas" : "Todas"}
            </Button>
            {devices.map((d) => (
                <Button
                    key={d.id}
                    type="button"
                    size="sm"
                    variant={selected.includes(d.id) ? "default" : "outline"}
                    className="rounded-full"
                    aria-pressed={selected.includes(d.id)}
                    onClick={() => toggle(d.id)}
                >
                    {d.name}
                </Button>
            ))}
        </div>
    );
}

export function StockerManager({ stockers, devices }: { stockers: Stocker[]; devices: Device[] }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [selected, setSelected] = useState<string[]>([]);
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
        <>
            <Card className="gap-4 p-5">
                <div>
                    <h2 className="font-semibold">Invitar repositor</h2>
                    <p className="text-sm text-muted-foreground">
                        Entra con su cuenta de Google. Solo ve las máquinas que elijas, sin ventas ni precios.
                    </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" />
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email de Google" />
                </div>
                <DevicePicker devices={devices} selected={selected} onChange={setSelected} />
                <Button
                    className="self-start"
                    disabled={pending || !name.trim() || !email.trim() || selected.length === 0}
                    onClick={() =>
                        run(() => createStocker({ name, email, deviceIds: selected }), "Repositor invitado", () => {
                            setName("");
                            setEmail("");
                            setSelected([]);
                        })
                    }
                >
                    <UserPlus />
                    Invitar
                </Button>
            </Card>

            {stockers.map((s) => (
                <Card key={s.id} className="gap-3 p-5">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{s.name}</p>
                            <p className="truncate text-sm text-muted-foreground">{s.email}</p>
                        </div>
                        <Badge variant="outline" className={TONES[s.enabled ? "success" : "danger"].badge}>
                            {s.enabled ? (s.lastLoginAt ? "Activo" : "Invitado") : "Sin acceso"}
                        </Badge>
                        <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => updateStocker(s.id, { enabled: !s.enabled }), s.enabled ? "Acceso cortado" : "Acceso restaurado")}>
                            {s.enabled ? "Cortar acceso" : "Restaurar"}
                        </Button>
                    </div>
                    <DevicePicker devices={devices} selected={s.deviceIds} onChange={(deviceIds) => run(() => updateStocker(s.id, { deviceIds }), "Máquinas actualizadas")} />
                </Card>
            ))}
        </>
    );
}
