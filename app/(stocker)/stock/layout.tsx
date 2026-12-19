import Link from "next/link";
import { LayoutDashboard, LogOut, Snowflake } from "lucide-react";

import { auth, signOut } from "@/auth";
import { Button } from "@/components/ui/button";

export default async function Layout({ children }: { children: React.ReactNode }) {
    const session = await auth();

    async function logout() {
        "use server";
        await signOut({ redirectTo: "/login" });
    }

    return (
        <div className="mx-auto flex min-h-dvh max-w-2xl flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-background/90 px-4 backdrop-blur">
                <Link href="/stock" className="flex min-w-0 items-center gap-3">
                    {session?.retailer?.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element -- bucket público
                        <img src={session.retailer.logoUrl} alt="" className="size-9 shrink-0 rounded-xl border bg-background object-cover" />
                    ) : (
                        // Sin logo del comercio va el nuestro, con el color de la marca
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-primary-foreground">
                            <Snowflake className="size-5" />
                        </span>
                    )}
                    <span className="min-w-0 leading-tight">
                        <span className="block truncate text-sm font-semibold">{session?.retailer?.name}</span>
                        <span className="block text-xs text-muted-foreground">Reposición</span>
                    </span>
                </Link>
                {session?.retailer?.role === "stocker" ? (
                    <form action={logout} className="ml-auto">
                        <Button type="submit" variant="ghost" size="sm">
                            <LogOut />
                            Salir
                        </Button>
                    </form>
                ) : (
                    // Dueño o administrador: vuelve a su panel
                    <Button variant="ghost" size="sm" className="ml-auto" nativeButton={false} render={<Link href="/" />}>
                        <LayoutDashboard />
                        Panel
                    </Button>
                )}
            </header>
            <main className="flex-1 space-y-4 p-4 pb-10">{children}</main>
        </div>
    );
}
