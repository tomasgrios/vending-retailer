import { ImageResponse } from "next/og";

// Íconos PNG de la app instalable, generados desde el mismo dibujo que public/icon.svg.
// Los navegadores exigen PNG de 192 y 512 px; "maskable" deja margen para que Android
// pueda recortarlo en círculo/gota sin cortar el dibujo, y "apple" va a sangre porque
// iOS le pone sus propias esquinas.
const BRAND = "#1c73c4";
const GLYPH = `<g transform="translate(106 106) scale(12.5)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#fff" stroke-width="2"><path d="m10 20-1.25-2.5L6 18"/><path d="M10 4 8.75 6.5 6 6"/><path d="m14 20 1.25-2.5L18 18"/><path d="m14 4 1.25 2.5L18 6"/><path d="m17 21-3-6h-4"/><path d="m17 3-3 6 1.5 3"/><path d="M2 12h6.5L10 9"/><path d="m20 10-1.5 2 1.5 2"/><path d="M22 12h-6.5L14 15"/><path d="m4 10 1.5 2L4 14"/><path d="m7 21 3-6-1.5-3"/><path d="m7 3 3 6h4"/></g>`;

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
