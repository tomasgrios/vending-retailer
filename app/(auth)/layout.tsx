import { Snowflake, Store } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted/40 p-6">
            <div className="flex items-center gap-3">
                <div className="relative flex size-10 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                    <Snowflake className="size-6" />
                    <span className="absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full bg-brand-primary text-primary-foreground ring-2 ring-background">
                        <Store className="size-3" />
                    </span>
                </div>
                <div className="flex flex-col leading-none">
                    <span className="text-xl font-extrabold tracking-tight text-brand-primary uppercase">
                        Vending
                    </span>
                    <span className="text-[10px] font-semibold tracking-widest text-foreground uppercase">
                        Retailers
                    </span>
                </div>
            </div>

            <div className="w-full max-w-sm space-y-4">{children}</div>
        </div>
    );
}
