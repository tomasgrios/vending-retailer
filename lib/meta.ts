import { PRODUCT_CATEGORIES } from "@/lib/product-categories";
import type { Tone } from "@/lib/semantic-colors";
import type {
    DeviceStatus,
    PaymentStatus,
    ProductCategory,
    TransactionStatus,
} from "@/services/portalService";

export const DEVICE_STATUS_META: Record<DeviceStatus, { label: string; tone: Tone }> = {
    online: { label: "En línea", tone: "success" },
    offline: { label: "Sin conexión", tone: "danger" },
    maintenance: { label: "Mantenimiento", tone: "warning" },
    disabled: { label: "Deshabilitada", tone: "neutral" },
};

// Para el retailer "pendiente" es una venta que todavía se está procesando
export const TRANSACTION_STATUS_META: Record<TransactionStatus, { label: string; tone: Tone }> = {
    completed: { label: "Completada", tone: "success" },
    pending: { label: "En proceso", tone: "info" },
    cancelled: { label: "Cancelada", tone: "neutral" },
    failed: { label: "Fallida", tone: "danger" },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, { label: string; tone: Tone }> = {
    paid: { label: "Cobrada", tone: "success" },
    pending: { label: "Pendiente", tone: "warning" },
    refunded: { label: "Reembolsada", tone: "info" },
    rejected: { label: "Rechazada", tone: "danger" },
};

export const CATEGORY_LABEL: Record<ProductCategory, string> = Object.fromEntries(
    PRODUCT_CATEGORIES.map((c) => [c.value, c.label]),
) as Record<ProductCategory, string>;

/** Estado de un reclamo, como se le cuenta al comercio. */
export const CLAIM_STATUS_META = {
    open: { label: "En revisión", tone: "warning" },
    answered: { label: "Respondido", tone: "info" },
    resolved: { label: "Resuelto", tone: "success" },
    rejected: { label: "Cerrado sin cambios", tone: "neutral" },
} as const;

export const CLAIM_REASON_LABEL: Record<string, string> = {
    overcharged: "Le cobraron de más",
    not_taken: "Le cobraron algo que no se llevó",
    did_not_open: "La puerta no abrió",
    bad_product: "Producto en mal estado",
    other: "Otro motivo",
};
