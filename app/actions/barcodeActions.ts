"use server";

/** Datos que sugerimos al escanear un código. Todo es opcional: Open Food Facts es colaborativo. */
export interface BarcodeSuggestion {
    name: string | null;
    /** Una de las categorías del portal (drinks, snacks...) si la pudimos deducir. */
    category: string | null;
    /** Foto frontal ya descargada, lista para armar un File en el cliente. */
    image: { base64: string; type: string } | null;
    /** El producto tiene foto pero no pudimos bajarla (el servidor de imágenes tardó o falló). */
    imageFailed: boolean;
}

interface OffProduct {
    product_name?: string;
    product_name_es?: string;
    brands?: string;
    quantity?: string;
    image_front_url?: string;
    categories_tags?: string[];
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // igual que el backend
const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
const OFF_HOST = ".openfoodfacts.org";

// Se evalúa en orden: la primera que coincide gana
const CATEGORY_RULES: [string, string[]][] = [
    ["drinks", ["beverages", "waters", "sodas", "juices", "beers", "wines", "energy-drinks"]],
    ["sweets", ["confectioneries", "chocolates", "candies", "sweet-snacks", "biscuits", "desserts"]],
    ["snacks", ["snacks", "chips", "crisps", "salty-snacks", "crackers"]],
    ["meals", ["meals", "sandwiches", "pizzas", "prepared-meals"]],
    ["healthy", ["fruits", "vegetables", "cereals-and-their-products", "plant-based-foods"]],
];

function guessCategory(tags: string[] = []): string | null {
    const clean = tags.map((t) => t.replace(/^[a-z]{2}:/, ""));
    for (const [category, keys] of CATEGORY_RULES) {
        if (keys.some((k) => clean.includes(k))) return category;
    }
    return null;
}

/** Marca + nombre + contenido, sin repetir la marca si el nombre ya la trae. */
function buildName(p: OffProduct): string | null {
    const base = (p.product_name_es || p.product_name || "").trim();
    if (!base) return null;
    const brand = (p.brands ?? "").split(",")[0].trim();
    const quantity = (p.quantity ?? "").trim();
    const parts = [
        brand && !base.toLowerCase().includes(brand.toLowerCase()) ? brand : "",
        base,
        quantity && !base.toLowerCase().includes(quantity.toLowerCase()) ? quantity : "",
    ].filter(Boolean);
    return parts.join(" ");
}

// El servidor de imágenes de Open Food Facts a veces tarda o corta: un reintento alcanza casi siempre
async function downloadImage(url: string) {
    for (let attempt = 0; attempt < 2; attempt++) {
        const image = await downloadImageOnce(url);
        if (image) return image;
    }
    return null;
}

async function downloadImageOnce(url: string) {
    try {
        const parsed = new URL(url);
        // Solo bajamos imágenes del propio Open Food Facts
        if (parsed.protocol !== "https:" || !parsed.hostname.endsWith(OFF_HOST)) return null;

        const res = await fetch(parsed, { signal: AbortSignal.timeout(10000) });
        if (!res.ok) return null;
        const type = res.headers.get("content-type")?.split(";")[0] ?? "";
        if (!IMAGE_TYPES.includes(type)) return null;

        const buffer = Buffer.from(await res.arrayBuffer());
        if (buffer.byteLength > MAX_IMAGE_BYTES) return null;
        return { base64: buffer.toString("base64"), type };
    } catch {
        return null;
    }
}

/**
 * Busca un código de barras en Open Food Facts (API pública y gratuita).
 * Devuelve { found: false } si no existe; un error de red no rompe el alta manual.
 */
export async function lookupBarcode(
    code: string,
): Promise<{ success: true; found: boolean; data?: BarcodeSuggestion } | { success: false }> {
    const ean = code.trim();
    if (!/^\d{8,14}$/.test(ean)) return { success: false };

    try {
        const fields = "product_name,product_name_es,brands,quantity,image_front_url,categories_tags";
        const res = await fetch(
            `https://world.openfoodfacts.org/api/v2/product/${ean}.json?fields=${fields}`,
            {
                // Open Food Facts pide identificar a la app; sin datos personales
                headers: { "User-Agent": "VendingRetailerPortal/1.0" },
                signal: AbortSignal.timeout(8000),
                next: { revalidate: 60 * 60 * 24 },
            },
        );
        if (res.status === 404) return { success: true, found: false };
        if (!res.ok) return { success: false };

        const json = (await res.json()) as { status?: number; product?: OffProduct };
        if (json.status !== 1 || !json.product) return { success: true, found: false };

        const p = json.product;
        const name = buildName(p);
        const image = p.image_front_url ? await downloadImage(p.image_front_url) : null;
        if (!name && !image) return { success: true, found: false };

        return {
            success: true,
            found: true,
            data: {
                name,
                category: guessCategory(p.categories_tags),
                image,
                imageFailed: Boolean(p.image_front_url) && !image,
            },
        };
    } catch {
        return { success: false };
    }
}
