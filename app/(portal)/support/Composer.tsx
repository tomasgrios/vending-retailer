"use client";

import { useState } from "react";
import { Paperclip, X } from "lucide-react";

import { CameraButton } from "@/components/camera-button";
import { EmojiPicker } from "@/components/emoji-picker";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toUploadableJpeg } from "@/lib/image";

/** Mensaje con foto opcional. */
export function useComposer() {
    const [body, setBody] = useState("");
    const [image, setImage] = useState<File | null>(null);

    const fill = async (form: FormData) => {
        form.set("body", body.trim());
        if (image) form.set("image", await toUploadableJpeg(image, { maxSide: 1600 }), "foto.jpg");
        return form;
    };
    const reset = () => {
        setBody("");
        setImage(null);
    };
    const empty = !body.trim() && !image;

    const field = (
        <div className="space-y-2">
            <Textarea className="resize-none" rows={4} maxLength={2000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Escribí tu mensaje..." aria-label="Mensaje" />
            <div className="flex items-center gap-2">
                <EmojiPicker onPick={(emoji) => setBody((current) => (current + emoji).slice(0, 2000))} />
                <Label className="flex h-9 cursor-pointer items-center gap-2 rounded-2xl border border-border px-3 text-sm">
                    <Paperclip className="size-4" />
                    {image ? "Cambiar foto" : "Adjuntar foto"}
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => setImage(e.target.files?.[0] ?? null)} />
                </Label>
                <CameraButton onPhoto={setImage} />
                {image && (
                    <Button type="button" variant="ghost" size="sm" className="min-w-0" onClick={() => setImage(null)}>
                        <span className="max-w-32 truncate">{image.name}</span>
                        <X />
                    </Button>
                )}
            </div>
        </div>
    );
    return { field, fill, reset, empty };
}
