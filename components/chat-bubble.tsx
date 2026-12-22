import { LinkifiedText } from "@/components/linkified-text";
import { cn } from "@/lib/utils";

/*
Burbuja de chat, la misma en todas las conversaciones (soporte, reclamos y consultas): lo propio a la
derecha en color fuerte, lo del otro lado a la izquierda en gris; el nombre y la hora van abajo.
`own`: el mensaje es de quien está mirando la pantalla.
*/
export function ChatBubble({ own, body, image, caption }: { own: boolean; body?: string | null; image?: React.ReactNode; caption: string }) {
    return (
        <li className={cn("flex flex-col", own ? "items-end" : "items-start")}>
            <div
                className={cn(
                    "space-y-2 rounded-2xl text-sm",
                    image ? "w-64 max-w-full p-1.5" : "max-w-[80%] px-3.5 py-2",
                    own ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted",
                )}
            >
                {image}
                {body && (
                    <p className={cn("whitespace-pre-wrap wrap-anywhere", image && "px-1.5")}>
                        <LinkifiedText text={body} onColor={own} />
                    </p>
                )}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{caption}</p>
        </li>
    );
}
