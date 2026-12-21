import { supportCode, ticketCode } from "@/lib/codes";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/format";
import { TONES } from "@/lib/semantic-colors";
import { SUPPORT_STATUS } from "@/lib/support";
import { LinkifiedText } from "@/components/linkified-text";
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
                    {supportCode(t.id)}
                    {t.device && ` · ${t.device.name}`}
                </span>
            </div>
            {t.ticket && (
                <Card className={cn("gap-1 p-3 text-sm", TONES.info.box)}>
                    <p className={cn("font-semibold", TONES.info.text)}>Ticket {ticketCode(t.ticket.id)}</p>
                    <p className="text-muted-foreground">
                        {["resolved", "closed"].includes(t.ticket.status) ? "El trabajo quedó resuelto." : t.ticket.status === "cancelled" ? "El ticket se canceló." : "Nuestros técnicos lo tienen asentado."}
                    </p>
                </Card>
            )}
            <Card className="gap-4 p-4">
                <ol className="space-y-3">
                    {t.messages.map((m) => (
                        <li key={m.id} className={cn("flex flex-col", m.author === "retailer" ? "items-end" : "items-start")}>
                            <div className={cn("space-y-2 rounded-2xl text-sm", m.imageUrl ? "w-64 max-w-full p-1.5" : "max-w-[85%] px-3.5 py-2", m.author === "retailer" ? "bg-primary text-primary-foreground" : "bg-muted")}>
                                {m.imageUrl && (
                                    <a href={m.imageUrl} target="_blank" rel="noreferrer">
                                        {/* eslint-disable-next-line @next/next/no-img-element -- enlace firmado que vence */}
                                        <img src={m.imageUrl} alt="Foto adjunta" className="max-h-72 w-full rounded-xl object-cover" />
                                    </a>
                                )}
                                {m.body && <p className={cn("whitespace-pre-wrap wrap-anywhere", m.imageUrl && "px-1.5")}><LinkifiedText text={m.body} onColor={m.author === "retailer"} /></p>}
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
