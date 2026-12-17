/**
 * Achica una foto (típicamente del celular, de varios MB) a un JPEG que entre en el
 * límite de subida del backend. Respeta la orientación de la cámara y rellena de blanco
 * las zonas transparentes (un PNG con fondo transparente quedaría negro en JPEG).
 */
export async function toUploadableJpeg(
    file: File,
    { maxSide = 2000, maxBytes = 2 * 1024 * 1024 }: { maxSide?: number; maxBytes?: number } = {},
): Promise<Blob> {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext("2d")!;
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    for (const quality of [0.85, 0.7, 0.55, 0.4]) {
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/jpeg", quality),
        );
        if (blob && blob.size <= maxBytes) return blob;
    }
    throw new Error("La imagen es demasiado grande.");
}
