"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import { useMounted } from "@/hooks/use-mounted";

const OPTIONS = [
    { value: "light", label: "Claro", icon: Sun },
    { value: "dark", label: "Oscuro", icon: Moon },
    { value: "system", label: "Automático", icon: Monitor },
] as const;

export function ThemePicker() {
    const { theme, setTheme } = useTheme();
    // El tema elegido solo se conoce en el navegador: antes de montar no se marca ninguno
    const mounted = useMounted();

    return (
        <div role="radiogroup" aria-label="Apariencia" className="flex flex-wrap gap-2">
            {OPTIONS.map(({ value, label, icon: Icon }) => {
                const selected = mounted && theme === value;
                return (
                    <Button
                        key={value}
                        role="radio"
                        aria-checked={selected}
                        variant={selected ? "default" : "outline"}
                        onClick={() => setTheme(value)}
                    >
                        <Icon />
                        {label}
                    </Button>
                );
            })}
        </div>
    );
}
