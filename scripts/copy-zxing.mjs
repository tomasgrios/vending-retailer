// El lector de códigos de barras (WASM) se sirve desde el portal, no desde un CDN: se copia al instalar.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/zxing", { recursive: true });
copyFileSync("node_modules/zxing-wasm/dist/reader/zxing_reader.wasm", "public/zxing/zxing_reader.wasm");
