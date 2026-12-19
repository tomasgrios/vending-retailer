"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, CloudUpload, ExternalLink, Image as ImageIcon, Loader2, ScanBarcode, Search, X } from "lucide-react";

import { lookupBarcode } from "@/app/actions/barcodeActions";
import { createProduct, downloadImage, updateProduct } from "@/app/actions/portalActions";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/toast";
import { googleImagesUrl, readTransfer, toImageFile } from "@/lib/dropped-image";
import { toUploadableJpeg } from "@/lib/image";
import { PRODUCT_CATEGORIES, categoryMeta } from "@/lib/product-categories";
import { cn } from "@/lib/utils";
import type { PortalProduct } from "@/services/portalService";

import { BarcodeScanner } from "./BarcodeScanner";

const ALLOWED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
const EAN_PATTERN = /^\d{8,14}$/;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // igual que el backend

interface ProductFormDialogProps {
    /** Si viene, el diálogo edita este producto; si no, crea uno nuevo. */
    product?: PortalProduct;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** Abre directo la cámara para escanear el código (alta rápida). */
    startScanning?: boolean;
}

// Se monta solo mientras el diálogo está abierto: el estado inicial siempre sale del
// producto actual y no hace falta un effect para reiniciarlo.
function ProductFormBody({
    product,
    onOpenChange,
    startScanning = false,
}: Omit<ProductFormDialogProps, "open">) {
    const router = useRouter();
    const isEdit = !!product;
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState(product?.name ?? "");
    const [ean, setEan] = useState(product?.ean ?? "");
    const [category, setCategory] = useState<string>(product?.category ?? "");
    // Si el SKU es igual al EAN lo dejamos vacío (se completa solo)
    const [sku, setSku] = useState(product?.sku && product.sku !== product.ean ? product.sku : "");
    const [enabled, setEnabled] = useState(product?.enabled === false ? "false" : "true");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [scanning, setScanning] = useState(startScanning);
    const [searching, setSearching] = useState(false);

    // Libera el object URL de la vista previa al cambiarlo o desmontar
    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const currentImage = removeImage ? null : (previewUrl ?? product?.imageUrl ?? null);
    const isValid = name.trim() !== "" && category !== "" && EAN_PATTERN.test(ean.trim());

    // Valida y aplica un archivo: de la galería, de la cámara o arrastrado.
    // Una foto del celular pesa varios MB: se achica sola para entrar en el límite.
    async function applyFile(file: File) {
        const allowed = ALLOWED_IMAGE_TYPES.includes(file.type);
        if (!allowed && !file.type.startsWith("image/")) {
            setImageError("El archivo tiene que ser una imagen.");
            return;
        }

        let ready = file;
        const isSvg = file.type === "image/svg+xml";
        // Otros formatos de la web (AVIF, GIF) se convierten a JPEG
        if (file.size > MAX_IMAGE_BYTES || !allowed) {
            if (isSvg) {
                setImageError("El SVG debe pesar menos de 2 MB.");
                return;
            }
            setProcessing(true);
            try {
                // Las fotos de producto se ven chicas: 1600 px de lado sobra
                const blob = await toUploadableJpeg(file, { maxSide: 1600, maxBytes: MAX_IMAGE_BYTES });
                ready = new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
            } catch {
                setImageError("No pudimos procesar la foto. Probá con otra.");
                return;
            } finally {
                setProcessing(false);
            }
        }

        setImageError(null);
        setImageFile(ready);
        setPreviewUrl(URL.createObjectURL(ready));
        setRemoveImage(false);
    }

    function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (file) void applyFile(file);
        e.target.value = ""; // permite volver a elegir el mismo archivo
    }

    async function handleDrop(e: React.DragEvent) {
        e.preventDefault();
        setIsDragging(false);
        const dropped = readTransfer(e.dataTransfer);
        if (!dropped.file && dropped.links.length === 0) return;
        setProcessing(true);
        const file = await toImageFile(dropped, downloadImage).catch(() => null);
        setProcessing(false);
        if (file) await applyFile(file);
        else setImageError("No pudimos bajar esa imagen. Clic derecho → Copiar imagen, y pegala con Ctrl+V.");
    }

    // Ctrl+V con una imagen copiada (el texto se sigue pegando normal en los campos)
    useEffect(() => {
        const onPaste = (event: ClipboardEvent) => {
            const file = Array.from(event.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"));
            if (!file) return;
            event.preventDefault();
            void applyFile(file);
        };
        window.addEventListener("paste", onPaste);
        return () => window.removeEventListener("paste", onPaste);
    }, []);

    function handleRemoveImage() {
        if (fileInputRef.current) fileInputRef.current.value = "";
        if (cameraInputRef.current) cameraInputRef.current.value = "";
        setImageFile(null);
        setPreviewUrl(null);
        setImageError(null);
        setRemoveImage(true);
    }

    // Busca el código en Open Food Facts y completa lo que encuentre (sin pisar lo que ya cargaste)
    async function autofill(code: string) {
        setSearching(true);
        const result = await lookupBarcode(code);
        setSearching(false);

        if (!result.success) {
            toast.add({
                title: "No pudimos buscar el producto",
                description: "Revisá tu conexión o completalo a mano.",
                type: "error",
            });
            return;
        }
        if (!result.found || !result.data) {
            toast.add({
                title: "No lo encontramos",
                description: "Ese código no está en la base pública. Completalo a mano.",
                type: "info",
            });
            return;
        }

        const { name: foundName, category: foundCategory, image, imageFailed } = result.data;
        if (foundName) setName((current) => (current.trim() ? current : foundName));
        if (foundCategory) setCategory((current) => current || foundCategory);
        if (image && !imageFile && !product?.imageUrl) {
            const bytes = Uint8Array.from(atob(image.base64), (c) => c.charCodeAt(0));
            applyFile(new File([bytes], `${code}.${image.type.split("/")[1]}`, { type: image.type }));
        }
        toast.add({
            title: "¡Lo encontramos!",
            description: imageFailed
                ? "No pudimos bajar la foto (el servidor tardó). Volvé a escanear o sacala vos."
                : "Revisá los datos y elegí la categoría si falta.",
            type: "success",
        });
    }

    const handleDetect = useCallback((code: string) => {
        setScanning(false);
        setEan(code);
        void autofill(code);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (loading || !isValid) return;

        const formData = new FormData();
        formData.set("name", name.trim());
        formData.set("ean", ean.trim());
        formData.set("category", category);
        formData.set("sku", sku.trim());
        formData.set("enabled", enabled);
        if (imageFile) formData.set("image", imageFile);
        if (isEdit && removeImage && !imageFile) formData.set("removeImage", "true");

        setLoading(true);
        const result = isEdit
            ? await updateProduct(product.id, formData)
            : await createProduct(formData);
        setLoading(false);

        if (!result.success) {
            toast.add({
                title: isEdit ? "No se pudo guardar el producto" : "No se pudo crear el producto",
                description: result.error,
                type: "error",
            });
            return;
        }

        toast.add({
            title: isEdit ? "Producto actualizado" : "Producto creado",
            description: `${result.data.name} se guardó correctamente.`,
            type: "success",
        });
        onOpenChange(false);
        router.refresh();
    }

    return (
        <form
            onSubmit={handleSubmit}
            onDragOver={(e) => {
                e.preventDefault(); // necesario para poder soltar acá
                setIsDragging(true);
            }}
            onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setIsDragging(false);
            }}
            onDrop={(e) => void handleDrop(e)}
        >
            <DialogHeader>
                <DialogTitle>{isEdit ? "Editar producto" : "Nuevo producto"}</DialogTitle>
                <DialogDescription>
                    {isEdit
                        ? "Cambiá los datos del producto o reemplazá su foto."
                        : "Sumá un producto a tu catálogo. Después lo podés agregar a un planograma."}
                </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
                {scanning && (
                    <BarcodeScanner onDetect={handleDetect} onClose={() => setScanning(false)} />
                )}

                <div className="grid gap-1.5">
                    <Label>Foto</Label>
                    <div
                        className={cn(
                            "flex items-center gap-4 rounded-lg border border-dashed p-3 transition-colors",
                            isDragging ? "border-primary bg-primary/5" : "border-border",
                        )}
                    >
                        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed bg-muted/50">
                            {currentImage ? (
                                <Image
                                    src={currentImage}
                                    alt="Vista previa del producto"
                                    fill
                                    // Foto en un bucket público o archivo local: no pasa por el optimizador
                                    unoptimized
                                    sizes="64px"
                                    className="object-cover"
                                />
                            ) : (
                                <ImageIcon className="size-5 text-muted-foreground" />
                            )}
                        </div>
                        <div className="space-y-1">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept={ALLOWED_IMAGE_TYPES.join(",")}
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            {/* Cámara trasera del celular: en la computadora este input no se muestra */}
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                className="hidden"
                                onChange={handleFileChange}
                            />
                            <div className="flex flex-wrap items-center gap-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={processing}
                                    onClick={() => cameraInputRef.current?.click()}
                                    className="md:hidden"
                                >
                                    {processing ? <Loader2 className="animate-spin" /> : <Camera />}
                                    Sacar foto
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={processing}
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    {processing ? <Loader2 className="animate-spin" /> : <CloudUpload />}
                                    {processing
                                        ? "Procesando..."
                                        : currentImage
                                          ? "Reemplazar"
                                          : "Elegir foto"}
                                </Button>
                                {currentImage && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="text-muted-foreground hover:text-destructive"
                                        aria-label="Quitar foto"
                                        onClick={handleRemoveImage}
                                    >
                                        <X />
                                    </Button>
                                )}
                            </div>
                            <p
                                className={cn(
                                    "text-xs",
                                    imageError ? "text-destructive" : "text-muted-foreground",
                                )}
                            >
                                {imageError ??
                                    (isDragging
                                        ? "Soltá la imagen acá"
                                        : "Sacá una foto, elegila, arrastrala o pegala con Ctrl+V.")}
                            </p>
                            {name.trim() !== "" && (
                                <a href={googleImagesUrl(name.trim())} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                                    <ExternalLink className="size-3" />
                                    Buscar en Google Imágenes
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid gap-1.5">
                    <Label htmlFor="product-name">Nombre</Label>
                    <Input
                        id="product-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Coca Cola Original 2,25 L"
                        required
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                        <Label htmlFor="product-ean">EAN</Label>
                        <div className="flex gap-1.5">
                            <Input
                                id="product-ean"
                                inputMode="numeric"
                                value={ean}
                                onChange={(e) => setEan(e.target.value.replace(/\D/g, ""))}
                                placeholder="7790895000901"
                                maxLength={14}
                                aria-invalid={(ean !== "" && !EAN_PATTERN.test(ean)) || undefined}
                                required
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                aria-label="Escanear código de barras"
                                onClick={() => setScanning(true)}
                            >
                                <ScanBarcode />
                            </Button>
                        </div>
                        {!isEdit && EAN_PATTERN.test(ean) ? (
                            <button
                                type="button"
                                disabled={searching}
                                onClick={() => void autofill(ean.trim())}
                                className="flex items-center gap-1 text-left text-xs font-medium text-primary hover:underline disabled:opacity-60"
                            >
                                {searching ? (
                                    <Loader2 className="size-3 animate-spin" />
                                ) : (
                                    <Search className="size-3" />
                                )}
                                {searching ? "Buscando..." : "Autocompletar con este código"}
                            </button>
                        ) : (
                            <p className="text-xs text-muted-foreground">De 8 a 14 dígitos.</p>
                        )}
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="product-sku">SKU</Label>
                        <Input
                            id="product-sku"
                            value={sku}
                            onChange={(e) => setSku(e.target.value)}
                            placeholder={ean || "Igual al EAN"}
                        />
                        <p className="text-xs text-muted-foreground">Opcional. Por defecto, el EAN.</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-1.5">
                        <Label htmlFor="product-category">Categoría</Label>
                        <Select value={category} onValueChange={(val) => setCategory(val ?? "")}>
                            <SelectTrigger id="product-category" className="w-full">
                                <SelectValue placeholder="Elegí una categoría">
                                    {category ? categoryMeta(category).label : undefined}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {PRODUCT_CATEGORIES.map(({ value, label, icon: Icon, text }) => (
                                    <SelectItem key={value} value={value}>
                                        <span className="flex items-center gap-2">
                                            <Icon className={`size-3.5 ${text}`} />
                                            {label}
                                        </span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-1.5">
                        <Label htmlFor="product-status">Estado</Label>
                        <Select value={enabled} onValueChange={(val) => setEnabled(val ?? "true")}>
                            <SelectTrigger id="product-status" className="w-full">
                                <SelectValue>{enabled === "true" ? "Activo" : "Inactivo"}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="true">Activo</SelectItem>
                                <SelectItem value="false">Inactivo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={loading || !isValid}>
                    {loading ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear producto"}
                </Button>
            </DialogFooter>
        </form>
    );
}

export function ProductFormDialog({ open, onOpenChange, ...props }: ProductFormDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <ProductFormBody onOpenChange={onOpenChange} {...props} />
            </DialogContent>
        </Dialog>
    );
}
