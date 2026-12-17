"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { ChevronDown, Check, ArrowUpDown } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

export interface SortOption {
    label: string;
    value: string;
    icon?: React.ReactNode;
}

interface FilterSortProps {
    title?: string;
    icon?: LucideIcon;
    paramKey?: string;
    options: SortOption[];
}

export function FilterSort({
    title = "Ordenar por",
    icon: DefaultIcon = ArrowUpDown,
    paramKey = "sort",
    options,
}: FilterSortProps) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const currentSort = searchParams.get(paramKey) || "";
    const selectedOption = options.find((opt) => opt.value === currentSort);

    const handleSelect = (value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("page"); // cambiar el orden vuelve a la primera página

        if (value === currentSort) {
            params.delete(paramKey);
        } else {
            params.set(paramKey, value);
        }

        const query = params.toString();
        router.push(query ? `?${query}` : window.location.pathname, {
            scroll: false,
        });
    };

    const ActiveIcon = selectedOption?.icon || (
        <DefaultIcon className="h-4 w-4 text-muted-foreground" />
    );

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="outline" className="bg-input/50!">
                        {ActiveIcon}
                        <span>
                            {selectedOption ? selectedOption.label : title}
                        </span>
                        <ChevronDown className="h-4 w-4 text-muted-foreground opacity-70 ml-auto" />
                    </Button>
                }
            ></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                {options.map((option) => {
                    const isSelected = option.value === currentSort;
                    return (
                        <DropdownMenuItem
                            key={option.value}
                            onClick={() => handleSelect(option.value)}
                        >
                            <div className="flex items-center gap-2 flex-1">
                                {option.icon}
                                <span>{option.label}</span>
                            </div>
                            {isSelected && <Check className="h-4 w-4" />}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
