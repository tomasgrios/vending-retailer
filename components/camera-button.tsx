import { Camera } from "lucide-react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/*
Abre la cámara del celular para sacar la foto en el momento. Hace falta un botón aparte: en Android,
el selector de archivos común muchas veces ofrece solo la galería. En la computadora no se muestra.
*/
export function CameraButton({ onPhoto, label = "Sacar foto", disabled, className }: { onPhoto: (file: File) => void; label?: string; disabled?: boolean; className?: string }) {
    return (
        <Label
            className={cn(
                "hidden h-9 cursor-pointer items-center gap-2 rounded-2xl border border-border px-3 text-sm pointer-coarse:flex",
                disabled && "pointer-events-none opacity-50",
                className,
            )}
        >
            <Camera className="size-4" />
            {label}
            <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                disabled={disabled}
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    // Permite sacar otra enseguida
                    e.target.value = "";
                    if (file) onPhoto(file);
                }}
            />
        </Label>
    );
}
