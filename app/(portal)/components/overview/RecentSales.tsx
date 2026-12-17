import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import type { Overview } from "@/services/portalService";

import { SalesTable } from "../sales/SalesTable";

/** Las últimas ventas, con enlace al detalle. */
export function RecentSales({ data }: { data: Overview }) {
    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Ventas recientes</CardTitle>
                <CardDescription>Las últimas operaciones de tus vendings</CardDescription>
                <CardAction>
                    <Button
                        variant="outline"
                        size="sm"
                        nativeButton={false}
                        render={<Link href="/sales">Ver todas</Link>}
                    />
                </CardAction>
            </CardHeader>
            <CardContent>
                <SalesTable rows={data.recent} currency={data.currency} />
            </CardContent>
        </Card>
    );
}
