"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";

import {
    Combobox,
    ComboboxChip,
    ComboboxChips,
    ComboboxChipsInput,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxItem,
    ComboboxList,
    ComboboxValue,
    useComboboxAnchor,
} from "@/components/ui/combobox";

export interface FilterOption {
    label: string;
    value: string;
    icon?: React.ReactNode;
}

interface FilterComboboxProps {
    title: string;
    icon: LucideIcon;
    paramKey: string;
    options: FilterOption[];
}

export function FilterCombobox({
    title,
    icon: Icon,
    paramKey,
    options,
}: FilterComboboxProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const anchor = useComboboxAnchor();

    const optionsMap = React.useMemo(
        () => new Map(options.map((option) => [option.value, option])),
        [options],
    );

    const selectedFromUrl = React.useMemo(() => {
        const value = searchParams.get(paramKey);

        return value ? value.split(",").filter(Boolean) : [];
    }, [searchParams, paramKey]);

    const selectedValues = selectedFromUrl;

    const handleValueChange = (values: string[]) => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("page"); // un filtro nuevo vuelve a la primera página

        if (values.length > 0) {
            params.set(paramKey, values.join(","));
        } else {
            params.delete(paramKey);
        }

        const query = params.toString();

        router.replace(query ? `${pathname}?${query}` : pathname, {
            scroll: false,
        });
    };

    const items = React.useMemo(
        () => options.map((option) => option.value),
        [options],
    );

    const hasSelection = selectedValues.length > 0;

    return (
        <Combobox
            multiple
            autoHighlight
            items={items}
            value={selectedValues}
            onValueChange={handleValueChange}
            aria-label={title}
        >
            <ComboboxChips ref={anchor}>
                {!hasSelection && (
                    <div className="flex items-center gap-1.5 text-foreground">
                        <Icon className="size-4" />
                        <span>{title}</span>
                    </div>
                )}

                <ComboboxValue>
                    {(values) => (
                        <>
                            {values.map((value: string) => {
                                const option = optionsMap.get(value);

                                return (
                                    <ComboboxChip key={value}>
                                        {option?.icon && (
                                            <span className="flex shrink-0 items-center">
                                                {option.icon}
                                            </span>
                                        )}

                                        {option?.label ?? value}
                                    </ComboboxChip>
                                );
                            })}

                            <ComboboxChipsInput className="w-1!" />
                        </>
                    )}
                </ComboboxValue>

                {!hasSelection && (
                    <ChevronDown className="size-4 text-muted-foreground opacity-70" />
                )}
            </ComboboxChips>

            <ComboboxContent anchor={anchor}>
                <ComboboxEmpty>No se encontraron opciones.</ComboboxEmpty>

                <ComboboxList>
                    {(value) => {
                        const option = optionsMap.get(value);

                        return (
                            <ComboboxItem key={value} value={value}>
                                <div className="flex items-center gap-2">
                                    {option?.icon && (
                                        <span className="flex shrink-0 items-center">
                                            {option.icon}
                                        </span>
                                    )}

                                    <span>{option?.label ?? value}</span>
                                </div>
                            </ComboboxItem>
                        );
                    }}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    );
}
