"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, LogOut, Settings } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu({ retailerName }: { retailerName: string }) {
    const { data: session } = useSession();

    const name = session?.user?.name || "Usuario";
    const email = session?.user?.email || "";
    const avatar = session?.user?.image || "";
    const initial = name.trim().charAt(0).toUpperCase() || "U";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <button
                        type="button"
                        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted"
                    />
                }
            >
                <Avatar className="size-7">
                    <AvatarImage src={avatar} alt={name} />
                    <AvatarFallback>{initial}</AvatarFallback>
                </Avatar>
                <span className="hidden max-w-32 truncate text-sm font-medium md:block">
                    {name}
                </span>
                <ChevronDown className="hidden size-3.5 text-muted-foreground md:block" />
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-fit min-w-56" align="end" sideOffset={8}>
                <DropdownMenuGroup>
                    <DropdownMenuLabel className="p-0 font-normal">
                        <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                            <Avatar>
                                <AvatarImage src={avatar} alt={name} />
                                <AvatarFallback>{initial}</AvatarFallback>
                            </Avatar>
                            <div className="grid min-w-0 flex-1 leading-tight">
                                <span className="truncate font-medium">{name}</span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {email}
                                </span>
                                <span className="truncate text-xs text-muted-foreground">
                                    {retailerName}
                                </span>
                            </div>
                        </div>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                    <DropdownMenuItem render={<Link href="/settings" />}>
                        <Settings />
                        Configuración
                    </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                    variant="destructive"
                    onClick={() => signOut({ callbackUrl: "/login" })}
                >
                    <LogOut />
                    Cerrar sesión
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
