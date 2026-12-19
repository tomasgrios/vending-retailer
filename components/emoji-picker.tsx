"use client";

import { Smile } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Los que sirven para una consulta; no hace falta el catálogo entero
const EMOJIS = ["😊", "🙂", "😄", "😅", "😉", "🤔", "😕", "😔", "🙏", "🙌", "👍", "👌", "👋", "🤝", "💜", "✨", "🎉", "✅", "❌", "⚠️", "📷", "💳", "🧾", "🥤"];

export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button type="button" variant="ghost" size="icon" aria-label="Agregar emoji" />}>
                <Smile />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="grid w-64 grid-cols-6 gap-1 p-2">
                {EMOJIS.map((emoji) => (
                    <DropdownMenuItem key={emoji} onClick={() => onPick(emoji)} className="justify-center px-0 text-xl">
                        {emoji}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
