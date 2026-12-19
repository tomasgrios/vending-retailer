import { ImageResponse } from "next/og";

// Íconos PNG de la app instalable, generados desde el mismo dibujo que public/icon.svg.
// Los navegadores exigen PNG de 192 y 512 px; "maskable" deja margen para que Android
// pueda recortarlo en círculo/gota sin cortar el dibujo, y "apple" va a sangre porque
// iOS le pone sus propias esquinas.
const BRAND = "#1c73c4";
const GLYPH = `<g transform="translate(36 36) scale(11.8)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#fff" stroke-width="2"><path d="m10 20-1.25-2.5L6 18"/><path d="M10 4 8.75 6.5 6 6"/><path d="m14 20 1.25-2.5L18 18"/><path d="m14 4 1.25 2.5L18 6"/><path d="m17 21-3-6h-4"/><path d="m17 3-3 6 1.5 3"/><path d="M2 12h6.5L10 9"/><path d="m20 10-1.5 2 1.5 2"/><path d="M22 12h-6.5L14 15"/><path d="m4 10 1.5 2L4 14"/><path d="m7 21 3-6-1.5-3"/><path d="m7 3 3 6h4"/></g><circle cx="388" cy="388" r="92" fill="#fff" stroke="#1c73c4" stroke-width="16"/><g transform="translate(332 332) scale(4.6)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#1c73c4" stroke-width="2.2"><path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/></g>`;

const KINDS = {
    "192": { size: 192, full: false, scale: 1 },
    "512": { size: 512, full: false, scale: 1 },
    maskable: { size: 512, full: true, scale: 0.7 },
    apple: { size: 180, full: true, scale: 0.8 },
} as const;

type Kind = keyof typeof KINDS;

export const dynamic = "force-static";

export function generateStaticParams() {
    return (Object.keys(KINDS) as Kind[]).map((kind) => ({ kind }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
    const { kind } = await params;
    const spec = KINDS[kind as Kind];
    if (!spec) return new Response("Not found", { status: 404 });

    const offset = (512 * (1 - spec.scale)) / 2;
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">` +
        `<rect width="512" height="512" ${spec.full ? "" : 'rx="112" '}fill="${BRAND}"/>` +
        `<g transform="translate(${offset} ${offset}) scale(${spec.scale})">${GLYPH}</g></svg>`;
    const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

    return new ImageResponse(
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} width={spec.size} height={spec.size} alt="" />,
        { width: spec.size, height: spec.size },
    );
}
