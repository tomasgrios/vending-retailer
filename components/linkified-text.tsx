import { Fragment } from "react";

import { cn } from "@/lib/utils";

// Con "http(s)://" o empezando con "www."
const URL_PATTERN = /((?:https?:\/\/|\bwww\.)[^\s<>"]+)/gi;

/*
Convierte las direcciones de un texto en enlaces con color; el resto queda como texto.
`onColor`: el texto está sobre una burbuja de color fuerte, donde el azul no se leería.
*/
export function LinkifiedText({ text, onColor = false }: { text: string; onColor?: boolean }) {
    // Con un grupo de captura, los elementos impares del split son las direcciones
    return text.split(URL_PATTERN).map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        // El punto o la coma del final son de la oración, no del enlace
        const url = part.replace(/[.,;:!?)\]]+$/, "");
        return (
            <Fragment key={i}>
                <a
                    href={/^https?:/i.test(url) ? url : `https://${url}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn("font-medium wrap-anywhere underline underline-offset-2 hover:opacity-80", !onColor && "text-blue-700 dark:text-blue-400")}
                >
                    {url}
                </a>
                {part.slice(url.length)}
            </Fragment>
        );
    });
}
