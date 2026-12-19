// Alfabeto de los códigos de máquina (Crockford base32: sin I, L, O ni U).
const CODE_RE = /^[0-9A-HJKMNP-TV-Z]{8}$/;

/** Mayúsculas, sin guiones ni espacios, y se perdonan las confusiones típicas (O→0, I/L→1). */
const normalize = (raw: string) => raw.toUpperCase().replace(/[\s-]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");

/** Como se lee en el sticker: K7Q2-XM4P */
export const formatMachineCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

/** Saca el código del QR (https://app.../m/K7Q2XM4P) o de un código suelto; null si no lo es. */
export function parseMachineCode(text: string): string | null {
    let candidate = text.trim();

    try {
        const match = new URL(candidate).pathname.match(/^\/m\/([^/]+)\/?$/);
        if (!match) return null;
        candidate = decodeURIComponent(match[1]);
    } catch {
        // no es una dirección: se prueba como código suelto
    }

    const code = normalize(candidate);
    return CODE_RE.test(code) ? code : null;
}
