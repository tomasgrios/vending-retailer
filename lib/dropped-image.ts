/*
Imagen arrastrada o pegada sobre el formulario. Desde otra pestaña (ej. Google Imágenes) el
navegador a veces entrega el archivo y a veces solo un enlace: en ese caso la baja el server.
*/

export interface RemoteImage {
    type: string;
    base64: string;
}
type FetchRemote = (url: string) => Promise<RemoteImage | null>;

const toFile = (blob: Blob) => new File([blob], `imagen.${blob.type.split("/")[1]?.split("+")[0] ?? "jpg"}`, { type: blob.type });

/* Hay que leer el evento en el momento: después de un `await` el navegador ya lo vació. */
export function readTransfer(data: DataTransfer) {
    const file = Array.from(data.files).find((f) => f.type.startsWith("image/")) ?? null;
    const html = data.getData("text/html");
    const src = html ? (new DOMParser().parseFromString(html, "text/html").querySelector("img")?.getAttribute("src") ?? null) : null;
    const link = data.getData("text/uri-list").split("\n").find((l) => l.trim() && !l.startsWith("#"))?.trim() ?? null;
    let original: string | null = null;
    try {
        // Los resultados de Google traen en el enlace la imagen en tamaño completo
        original = link ? new URL(link).searchParams.get("imgurl") : null;
    } catch {
        // no es una dirección
    }
    return { file, links: [original, src, link].filter((l): l is string => Boolean(l)) };
}

export async function toImageFile({ file, links }: ReturnType<typeof readTransfer>, fetchRemote: FetchRemote) {
    // Primero la original de Google: el archivo arrastrado suele ser la miniatura
    for (const [index, link] of links.entries()) {
        if (file && index > 0) break;
        if (link.startsWith("data:image/")) return toFile(await (await fetch(link)).blob());
        if (!/^https?:/.test(link)) continue;
        const remote = await fetchRemote(link).catch(() => null);
        if (remote) {
            const bytes = Uint8Array.from(atob(remote.base64), (c) => c.charCodeAt(0));
            return toFile(new Blob([bytes], { type: remote.type }));
        }
    }
    return file;
}

export const googleImagesUrl = (query: string) => `https://www.google.com/search?udm=2&q=${encodeURIComponent(query)}`;
