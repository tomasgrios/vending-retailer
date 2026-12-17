"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface FilterSearchProps {
    placeholder?: string;
    paramKey: string;
}

/** Buscador atado a la URL. Se aplica al presionar Enter. */
export function FilterSearch({ placeholder = "Buscar...", paramKey }: FilterSearchProps) {
    const searchParams = useSearchParams();
    const current = searchParams.get(paramKey) ?? "";

    // `key`: si la URL cambia desde afuera (limpiar filtros), el campo se reinicia solo
    return (
        <SearchField
            key={current}
            initialValue={current}
            placeholder={placeholder}
            paramKey={paramKey}
        />
    );
}

function SearchField({
    initialValue,
    placeholder,
    paramKey,
}: FilterSearchProps & { initialValue: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [term, setTerm] = React.useState(initialValue);

    const apply = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value.trim() !== "") params.set(paramKey, value.trim());
        else params.delete(paramKey);
        params.delete("page"); // un filtro nuevo vuelve a la primera página

        const query = params.toString();
        router.push(query ? `?${query}` : window.location.pathname, { scroll: false });
    };

    return (
        <div className="relative flex w-80 max-w-full items-center">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && apply(term)}
                placeholder={placeholder}
                aria-label={placeholder}
                className="pr-9 pl-9"
            />
            {term && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label="Borrar búsqueda"
                    onClick={() => {
                        setTerm("");
                        apply("");
                    }}
                >
                    <X className="size-4" />
                </Button>
            )}
        </div>
    );
}
