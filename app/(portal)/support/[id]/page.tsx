import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { SUPPORT_STATUS } from "@/lib/support";
import { cn } from "@/lib/utils";
import { orNotFound } from "@/services/apiClient";
import { getThread } from "@/services/supportService";

import { Reply } from "./Reply";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { data: t } = await orNotFound(getThread(id));

    return (
        <div className="mx-auto max-w-3xl space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-xl font-semibold tracking-tight">{t.subject}</h1>
                <Badge variant="outline" className={TONES[SUPPORT_STATUS[t.status].tone].badge}>
                    {SUPPORT_STATUS[t.status].label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                    #{t.number}
                    {t.device && ` · ${t.device.name}`}
                </span>
            </div>
            <Card className="gap-4 p-4">
                <ol className="space-y-3">
                    {t.messages.map((m) => (
                        <li key={m.id} className={cn("flex flex-col", m.author === "retailer" ? "items-end" : "items-start")}>
                            <div className={cn("max-w-[85%] space-y-2 rounded-2xl px-3.5 py-2 text-sm", m.author === "retailer" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                                {m.imageUrl && (
                                    <a href={m.imageUrl} target="_blank" rel="noreferrer">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- enlace firmado que vence */}
                                        <img src={m.imageUrl} alt="Foto adjunta" className="max-h-64 rounded-xl" />
                                    </a>
                                )}
                                {m.body && <p className="whitespace-pre-wrap wrap-anywhere">{m.body}</p>}
                            </div>
                            <p className="mt-1 text-[11px] text-muted-foreground">
                                {m.author === "staff" ? `${m.authorName} · Vending` : m.authorName} · {formatDateTime(m.createdAt)}
                            </p>
                        </li>
                    ))}
                </ol>
                <Reply id={t.id} closed={t.status === "closed"} />
            </Card>
        </div>
    );
}
