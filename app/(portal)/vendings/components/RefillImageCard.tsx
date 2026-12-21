"use client";

import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";

import { uploadRefillImage } from "@/app/actions/portalActions";
import { CameraButton } from "@/components/camera-button";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { formatDate } from "@/lib/format";
import { toUploadableJpeg } from "@/lib/image";

import { VendingPlaceholder } from "./VendingPlaceholder";

export function RefillImageCard({
    deviceId,
    image,
}: {
    deviceId: string;
    image: { url: string; uploadedAt: string } | null;
}) {
    const router = useRouter();
    const input = useRef<HTMLInputElement>(null);
    const [pending, startTransition] = useTransition();

    const fail = (description: string) => {
        toast.add({ title: "No se pudo subir la foto", description, type: "error" });
    };

    const upload = (file: File) =>
        startTransition(async () => {
            let blob: Blob;
            try {
                blob = await toUploadableJpeg(file);
            } catch {
                return fail("Probá con una foto JPG, PNG o WebP.");
            }
            const formData = new FormData();
            formData.append("image", blob, "refill.jpg");
            const result = await uploadRefillImage(deviceId, formData);
            if (!result.success) return fail(result.error);
            toast.add({ title: "Foto actualizada", type: "success" });
            router.refresh();
        });

    return (
        <Card>
            <CardHeader>
                <CardTitle>Última reposición</CardTitle>
                <CardDescription>
                    {image
                        ? `Foto del ${formatDate(image.uploadedAt)}. Subí una nueva cada vez que repongas.`
                        : "Sacale una foto de frente a la máquina después de reponerla."}
                </CardDescription>
                <CardAction className="flex flex-wrap justify-end gap-2">
                    <CameraButton onPhoto={upload} disabled={pending} className="h-8 rounded-md" />
                    <Button
                        size="sm"
                        disabled={pending}
                        onClick={() => input.current?.click()}
                    >
                        <Camera />
                        {pending ? "Subiendo..." : image ? "Actualizar foto" : "Subir foto"}
                    </Button>
                </CardAction>
            </CardHeader>
            <CardContent>
                <input
                    ref={input}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (file) upload(file);
                    }}
                />
                {image ? (
                    <a href={image.url} target="_blank" rel="noopener noreferrer">
                        {/* URL firmada y temporal: next/image no aplica */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={image.url}
                            alt="Frente de la máquina en la última reposición"
                            className="mx-auto max-h-112 rounded-lg border object-contain"
                        />
                    </a>
                ) : (
                    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-6">
                        <VendingPlaceholder className="h-56 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                            Sin foto cargada.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
