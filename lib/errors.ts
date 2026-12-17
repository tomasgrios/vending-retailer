/*
Mensajes del backend (en inglés) → texto para el retailer. Lo que no está en la lista se
muestra tal cual, así un error nuevo nunca queda oculto.
*/
const MESSAGES: [RegExp, string][] = [
    [/EAN already exists/i, "Ya existe un producto con ese EAN."],
    [/SKU already exists/i, "Ya existe un producto con ese SKU."],
    [/EAN must be 8 to 14 digits/i, "El EAN debe tener entre 8 y 14 dígitos."],
    [/Category must be one of/i, "Elegí una categoría válida."],
    [/Name is required|Name cannot be empty/i, "El nombre no puede estar vacío."],
    [/Name is too long/i, "El nombre es demasiado largo."],
    [/Description is too long/i, "La descripción es demasiado larga."],
    [/EAN is required/i, "El EAN es obligatorio."],
    [/Image exceeds 2MB/i, "La imagen supera los 2 MB."],
    [/Image must be PNG, JPEG, WebP or SVG/i, "La imagen debe ser PNG, JPEG, WebP o SVG."],
    [/Failed to upload image/i, "No pudimos subir la imagen. Probá de nuevo."],
    [/Product is already in this planogram/i, "Ese producto ya está en el planograma."],
    [/do(es)? not belong to this retailer/i, "Ese producto no pertenece a tu catálogo."],
    [/Price must be a number/i, "El precio tiene que ser un número mayor o igual a 0."],
    [/Duplicate product in items/i, "Hay un producto repetido en el planograma."],
    [/Planogram not found/i, "No encontramos ese planograma."],
    [/Product not found/i, "No encontramos ese producto."],
    [/Device not found/i, "No encontramos ese vending."],
    [/Nothing to update/i, "No hay cambios para guardar."],
];

export function translateError(message: string | undefined, fallback: string) {
    if (!message) return fallback;
    return MESSAGES.find(([re]) => re.test(message))?.[1] ?? message;
}
