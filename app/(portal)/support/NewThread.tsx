"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageSquarePlus, Send } from "lucide-react";

import { createThread } from "@/app/actions/supportActions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/toast";
import { SUPPORT_CATEGORIES } from "@/lib/support";

import { useComposer } from "./Composer";

export function NewThread({ devices }: { devices: { id: string; name: string }[] }) {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [category, setCategory] = useState("");
    const [deviceId, setDeviceId] = useState("");
    const [subject, setSubject] = useState("");
    const [pending, startTransition] = useTransition();
    const composer = useComposer();

    if (!open) {
        return (
            <Button className="h-11" onClick={() => setOpen(true)}>
                <MessageSquarePlus />
                Nueva consulta
            </Button>
        );
    }

    const send = () =>
        startTransition(async () => {
            const form = new FormData();
            form.set("category", category);
            form.set("subject", subject.trim());
            if (category === "machine") form.set("deviceId", deviceId);
            const result = await createThread(await composer.fill(form));
            if (!result.success) {
                toast.add({ title: "No se pudo", description: result.error, type: "error" });
                return;
            }
            router.push(`/support/${result.id}`);
        });

    const chip = (selected: boolean) => ({ type: "button" as const, size: "sm" as const, variant: selected ? ("default" as const) : ("outline" as const), className: "rounded-full", "aria-pressed": selected });

    return (
        <Card className="gap-4 p-5">
            <div className="space-y-2">
                <p className="text-sm font-medium">¿Sobre qué es?</p>
                <div className="flex flex-wrap gap-2">
                    {SUPPORT_CATEGORIES.map((c) => (
                        <Button key={c.value} {...chip(category === c.value)} onClick={() => setCategory(c.value)}>
                            {c.label}
                        </Button>
                    ))}
                </div>
            </div>
            {category === "machine" && devices.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {devices.map((d) => (
                        <Button key={d.id} {...chip(deviceId === d.id)} onClick={() => setDeviceId(d.id)}>
                            {d.name}
                        </Button>
                    ))}
                </div>
            )}
            <Input value={subject} maxLength={120} onChange={(e) => setSubject(e.target.value)} placeholder="Asunto" aria-label="Asunto" />
            {composer.field}
            <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setOpen(false)}>
                    Cancelar
                </Button>
                <Button disabled={pending || !category || !subject.trim() || composer.empty} onClick={send}>
                    <Send />
                    Enviar
                </Button>
            </div>
        </Card>
    );
}
