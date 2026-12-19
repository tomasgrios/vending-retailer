/*
Lector de códigos de barras de productos (EAN/UPC). Chrome en Android trae uno nativo; Safari en
iPhone no, así que ahí se usa ZXing (WASM, servido desde /zxing).
*/

export interface BarcodeReader {
    detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
interface ReaderConstructor {
    new (options: { formats: typeof FORMATS }): BarcodeReader;
    getSupportedFormats?: () => Promise<string[]>;
}

const FORMATS: ("ean_13" | "ean_8" | "upc_a" | "upc_e")[] = ["ean_13", "ean_8", "upc_a", "upc_e"];

export async function createBarcodeReader(): Promise<BarcodeReader> {
    const Native = (window as unknown as { BarcodeDetector?: ReaderConstructor }).BarcodeDetector;
    // Hay navegadores de escritorio con el lector nativo pero sin EAN
    const supported: string[] = (await Native?.getSupportedFormats?.().catch(() => undefined)) ?? [];
    if (Native && supported.includes("ean_13")) {
        return new Native({ formats: FORMATS });
    }
    const { BarcodeDetector, prepareZXingModule } = await import("barcode-detector/ponyfill");
    prepareZXingModule({
        overrides: { locateFile: (path: string, prefix: string) => (path.endsWith(".wasm") ? `/zxing/${path}` : prefix + path) },
    });
    return new BarcodeDetector({ formats: FORMATS });
}
