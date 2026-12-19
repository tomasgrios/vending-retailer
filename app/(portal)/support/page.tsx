import { supportCode } from "@/lib/codes";
import Link from "next/link";
import { ChevronRight, MessagesSquare } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { SUPPORT_STATUS } from "@/lib/support";
import { getDevices } from "@/services/portalService";
import { getThreads } from "@/services/supportService";

import { EmptyState } from "../components/layout/empty-state";
import { PageHeader } from "../components/layout/page-header";
import { NewThread } from "./NewThread";

export default async function Page() {
    const [{ data }, devices] = await Promise.all([getThreads(), getDevices()]);

    return (
        <div className="space-y-6">
            <PageHeader icon={MessagesSquare} title="Soporte" description="Escribile al equipo de Vending y seguí las respuestas." />
            <NewThread devices={devices.data.map((d) => ({ id: d.id, name: d.name }))} />

            {data.threads.length === 0 ? (
                <EmptyState icon={MessagesSquare} tone="info" title="Todavía no hay consultas" description="Cuando necesites algo, escribinos desde acá." />
            ) : (
                <ul className="space-y-2">
                    {data.threads.map((t) => (
                        <li key={t.id}>
                            <Link href={`/support/${t.id}`}>
                                <Card className="flex-row items-center gap-3 p-4 transition-all hover:shadow-md">
                                    {t.unread && <span className="size-2.5 shrink-0 rounded-full bg-primary" aria-label="Sin leer" />}
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold">{t.subject}</p>
                                        <p className="truncate text-xs text-muted-foreground">{t.preview}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {supportCode(t.id)} · {formatDateTime(t.updatedAt)}
                                            {t.device && ` · ${t.device.name}`}
                                        </p>
                                    </div>
                                    <Badge variant="outline" className={TONES[SUPPORT_STATUS[t.status].tone].badge}>
                                        {SUPPORT_STATUS[t.status].label}
                                    </Badge>
                                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                </Card>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
