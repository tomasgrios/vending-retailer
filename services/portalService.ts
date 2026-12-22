import { apiFetch } from "./apiClient";

/*
Contrato del portal de retailers (vending-server, /api/v1/portal). Todo se filtra en
el backend por el retailer del token. Si el backend cambia, se actualiza acá.
*/

export type ProductCategory =
    | "drinks"
    | "meals"
    | "snacks"
    | "sweets"
    | "healthy"
    | "convenience";

export type DeviceStatus = "online" | "offline" | "maintenance" | "disabled";
export type TransactionStatus = "pending" | "completed" | "cancelled" | "failed";
export type PaymentStatus = "pending" | "paid" | "refunded" | "rejected";
export type SeriesRange = "24h" | "7d" | "30d";

export interface Profile {
    id: string;
    name: string;
    accessEmail: string | null;
    logoUrl: string | null;
    address: string | null;
    publicEmail: string | null;
    phone: string | null;
    website: string | null;
    currency: string;
    country: string | null;
    counts: { devices: number; products: number; planograms: number };
}

export interface TransactionRow {
    id: string;
    code: string;
    status: TransactionStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    device: { id: string; name: string } | null;
    units: number;
    total: number;
    firstItem: string | null;
    distinctItems: number;
    /** Solo en el historial de ventas */
    unpaid?: boolean;
    hasClaim?: boolean;
    customer?: Buyer | null;
    claim?: { code: string; status: ClaimStatus } | null;
    /** Total devuelto al cliente y fecha de la última devolución */
    refunded?: number;
    refundedAt?: string | null;
    /** Se corrigió el cobro de la compra (cambio de productos) */
    corrected?: boolean;
    correction?: string | null;
}

export type ClaimStatus = "open" | "answered" | "resolved" | "rejected";
/** Quien compró: el email llega enmascarado desde el server */
export interface Buyer {
    name: string;
    email: string;
}

export interface Overview {
    currency: string;
    kpis: {
        salesToday: number;
        salesSameDayLastWeek: number;
        transactionsToday: number;
        transactionsSameDayLastWeek: number;
        salesLast7d: number;
        /** Devuelto en los últimos 7 días (ya restado de las ventas) */
        refundsLast7d: number;
        transactionsLast7d: number;
        avgTicket7d: number;
        completed7d: number;
        pending: number;
        devices: { total: number; online: number };
    };
    /** Transacciones por día de la semana (0 = lunes) y hora, últimas 4 semanas */
    heatmap: {
        days: number;
        total: number;
        grid: number[][];
        peak: { day: number; hour: number; count: number } | null;
    };
    topProducts: { name: string; units: number; sales: number }[];
    topDevices: { id: string; name: string; transactions: number; sales: number }[];
    fleet: { online: number; offline: number; disabled: number; maintenance: number };
    recent: TransactionRow[];
}

export interface Series {
    range: SeriesRange;
    bucket: "hour" | "day";
    currency: string;
    mixedCurrency: boolean;
    buckets: {
        start: string;
        label: string;
        sales: number;
        transactions: number;
        prevSales: number;
        prevTransactions: number;
    }[];
    totals: {
        sales: number;
        transactions: number;
        prevSales: number;
        prevTransactions: number;
    };
}

export interface DeviceSummary {
    /** Estrellas de los últimos 90 días; null = sin opiniones */
    opinion: { rating: number; count: number } | null;
    id: string;
    name: string;
    latitude: number | null;
    address?: string | null;
    longitude: number | null;
    description: string | null;
    status: DeviceStatus;
    lastHeartbeat: string | null;
    planogram: { id: string; name: string } | null;
    productsCount: number;
    /** Productos en el mínimo o por debajo */
    lowStock: number;
    /** Código del QR pegado en la máquina (8 caracteres); null = sin asignar */
    qrCode: string | null;
    sales30d: number;
    transactions30d: number;
    refillImage: { url: string; uploadedAt: string } | null;
}

export interface CatalogItem {
    productId: string;
    name: string;
    /** Solo viene en el detalle del planograma */
    ean?: string;
    category: ProductCategory;
    imageUrl: string | null;
    enabled: boolean;
    price: number;
}

export interface Insights {
    days: number;
    currency: string;
    kpis: {
        sales: number;
        prevSales: number;
        refunded: number;
        prevRefunded: number;
        netSales: number;
        prevNetSales: number;
        orders: number;
        prevOrders: number;
        avgTicket: number;
        prevAvgTicket: number;
        customers: number;
        returningCustomers: number;
        returningRate: number | null;
        claims: number;
        prevClaims: number;
        claimRate: number | null;
        refundCount: number;
        ratingAvg: number | null;
        ratingCount: number;
        foundAllRate: number | null;
    };
    daily: { day: string; sales: number; refunds: number; orders: number }[];
    topProducts: { name: string; units: number; sales: number }[];
    devices: { id: string; name: string; sales: number; orders: number; refunds: number; claims: number }[];
    claimReasons: { reason: string; count: number }[];
    feedback: { rating: number; missing: string | null; wish: string | null; createdAt: string }[];
    /** Solo en el portal del comercio */
    stockCover?: { deviceId: string; deviceName: string; productName: string; quantity: number; perDay: number; daysLeft: number }[];
    unsold?: string[];
    unsoldCount?: number;
    /** Solo en operaciones */
    business?: {
        commission: number;
        debtTotal: number;
        debtCount: number;
        collected: number;
        helpRequests: number;
        corrections: { count: number; amount: number };
        leads: { total: number; new: number; contacted: number; won: number; lost: number; conversion: number | null };
        retailers: { id: string; name: string; sales: number; orders: number; refunds: number; claims: number; commission: number }[];
        reviewers: { name: string; reviewed: number; corrected: number }[];
    };
}

export interface DeviceDetail {
    id: string;
    qrCode: string | null;
    name: string;
    description: string | null;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
    status: DeviceStatus;
    lastHeartbeat: string | null;
    registeredAt: string;
    sales30d: number;
    transactions30d: number;
    planogram: { id: string; name: string; items: CatalogItem[] } | null;
    recent: TransactionRow[];
}

export interface TransactionDetail {
    /** Correcciones hechas a la compra después de un reclamo */
    adjustments: { createdAt: string; difference: number; before: { name: string; quantity: number }[]; after: { name: string; quantity: number }[] }[];
    id: string;
    code: string;
    status: TransactionStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    finalizedAt: string | null;
    device: { id: string; name: string } | null;
    items: { name: string; quantity: number; unitPrice: number; subtotal: number; imageUrl: string | null; stockNow: number | null }[];
    /** Suma de los productos, antes de descuentos */
    total: number;
    money: { discount: number; charged: number; collected: number; unpaid: number; forgiven: number; refunded: number };
    claim: { code: string; status: ClaimStatus; reason: string; createdAt: string } | null;
    refunds: { amount: number; createdAt: string }[];
    customer: Buyer | null;
    survey: { rating: number; foundAll: boolean; missing: string | null } | null;
    returningCustomer: boolean | null;
    doorSeconds: number | null;
}

export interface PortalProduct {
    id: string;
    name: string;
    ean: string;
    sku: string | null;
    category: ProductCategory;
    imageUrl: string | null;
    enabled: boolean;
    planograms: number;
    minPrice: number | null;
    maxPrice: number | null;
}

export interface PlanogramSummary {
    id: string;
    name: string;
    description: string | null;
    itemsCount: number;
    devices: { id: string; name: string }[];
    /** Hasta 4 fotos de productos, para la portada */
    previewImages: string[];
}

export interface PlanogramDetail {
    id: string;
    name: string;
    description: string | null;
    devices: { id: string; name: string }[];
    items: CatalogItem[];
}

export interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export interface TransactionFilters {
    /** "claimed", "refunded" (separados por coma) */
    flag?: string;
    page?: number;
    limit?: number;
    /** Uno o varios estados separados por coma */
    status?: string;
    /** Uno o varios vendings (uuid) separados por coma */
    deviceId?: string;
    /** Número de operación */
    search?: string;
    /** "newest" (default) | "oldest" */
    sort?: string;
    from?: string;
    to?: string;
}

export interface ProductFilters {
    /** Nombre, EAN o SKU */
    search?: string;
    /** Una o varias categorías separadas por coma */
    category?: string;
    /** "enabled", "disabled" o ambos separados por coma */
    status?: string;
    /** "az" (default) | "za" */
    sort?: string;
}

export interface PlanogramItemInput {
    productId: string;
    price: number;
    sortOrder: number;
}

export interface PlanogramPayload {
    name?: string;
    description?: string;
    /** Si viene, reemplaza TODOS los ítems del planograma */
    items?: PlanogramItemInput[];
}

export interface DevicePayload {
    name?: string;
    description?: string;
    planogramId?: string | null;
    /** Ubicación: van juntas; null/null la borra */
    latitude?: number | null;
    longitude?: number | null;
    address?: string;
}

export interface Place {
    label: string;
    latitude: number;
    longitude: number;
}

export const searchAddress = (q: string) => apiFetch<{ data: { results: Place[] } }>("/geocode", { query: { q } });
export const reverseAddress = (lat: number, lng: number) => apiFetch<{ data: { address: string } }>("/geocode/reverse", { query: { lat, lng } });

export const getProfile = () => apiFetch<{ data: Profile }>("/me");
export const getOverview = () => apiFetch<{ data: Overview }>("/overview");
export const getSeries = (range: SeriesRange) =>
    apiFetch<{ data: Series }>("/series", { query: { range } });
export interface RefillImage {
    /** URL firmada, vence en una hora */
    url: string;
    uploadedAt: string;
}

export const getRefillImage = (deviceId: string) =>
    apiFetch<{ data: RefillImage | null }>(
        `/devices/${encodeURIComponent(deviceId)}/refill-image`,
    );
export const uploadRefillImage = (deviceId: string, formData: FormData) =>
    apiFetch<{ data: RefillImage }>(
        `/devices/${encodeURIComponent(deviceId)}/refill-image`,
        { method: "POST", body: formData },
    );

export interface PushStatus {
    available: boolean;
    /** Clave pública VAPID para suscribir el navegador */
    publicKey: string | null;
    /** Si ESTE dispositivo ya está suscripto */
    subscribed: boolean;
    sales: boolean;
    offline: boolean;
    weekly: boolean;
    stock: boolean;
}

export const getPush = (endpoint?: string) =>
    apiFetch<{ data: PushStatus }>("/push", { query: { endpoint } });
export const subscribePush = (subscription: unknown) =>
    apiFetch<{ data: PushStatus }>("/push/subscribe", {
        method: "POST",
        body: JSON.stringify({ subscription }),
    });
export const unsubscribePush = (endpoint: string) =>
    apiFetch<{ data: PushStatus }>("/push/unsubscribe", {
        method: "POST",
        body: JSON.stringify({ endpoint }),
    });
export const savePushPreferences = (
    endpoint: string,
    preferences: Pick<PushStatus, "sales" | "offline" | "weekly" | "stock">,
) =>
    apiFetch<{ data: PushStatus }>("/push", {
        method: "PATCH",
        body: JSON.stringify({ endpoint, ...preferences }),
    });
export const testPush = (endpoint: string) =>
    apiFetch<{ data: { sent: boolean } }>("/push/test", {
        method: "POST",
        body: JSON.stringify({ endpoint }),
    });

export interface StockItem {
    productId: string;
    name: string;
    imageUrl: string | null;
    /** null = nunca se cargó ni se contó */
    quantity: number | null;
    minQuantity: number;
    /** Cuántas deberían quedar después de reponer; null = sin definir */
    idealQuantity: number | null;
    low: boolean;
}

export interface RestockStop {
    id: string;
    name: string;
    description: string | null;
    latitude: number | null;
    longitude: number | null;
    /** Productos agotados */
    soldOut: number;
    items: { productId: string; name: string; quantity: number; low: boolean; load: number | null }[];
}

export const getRestockPlan = () => apiFetch<{ data: { tracked: boolean; stops: RestockStop[] } }>("/restock-plan");

export const getStock = (id: string) => apiFetch<{ data: StockItem[] }>(`/devices/${id}/stock`);
export const saveStock = (id: string, items: { productId: string; quantity: number; minQuantity: number; idealQuantity: number | null }[]) =>
    apiFetch<{ data: StockItem[] }>(`/devices/${id}/stock`, { method: "PATCH", body: JSON.stringify({ items }) });

export interface PortalAccess {
    owner: string | null;
    admins: { id: string; name: string; email: string; lastLoginAt: string | null }[];
    /** Si quien está mirando es el dueño */
    isOwner: boolean;
}

export const getAccess = () => apiFetch<{ data: PortalAccess }>("/admins");
export const addAdmin = (input: { name: string; email: string }) => apiFetch("/admins", { method: "POST", body: JSON.stringify(input) });
export const removeAdmin = (id: string) => apiFetch(`/admins/${id}`, { method: "DELETE" });

export const fetchRemoteImage = (url: string) =>
    apiFetch<{ data: { type: string; base64: string } }>("/images/fetch", { method: "POST", body: JSON.stringify({ url }) });

export const getDevices = () => apiFetch<{ data: DeviceSummary[] }>("/devices");
export const getDevice = (id: string) =>
    apiFetch<{ data: DeviceDetail }>(`/devices/${encodeURIComponent(id)}`);
export const getTransactions = (filters: TransactionFilters) =>
    apiFetch<{ data: TransactionRow[]; pagination: Pagination }>("/transactions", {
        query: { ...filters },
    });
export const getTransaction = (id: string) =>
    apiFetch<{ data: TransactionDetail }>(`/transactions/${encodeURIComponent(id)}`);
export const getProducts = (filters: ProductFilters = {}) =>
    apiFetch<{ data: PortalProduct[] }>("/products", { query: { ...filters } });
export const getPlanograms = () =>
    apiFetch<{ data: PlanogramSummary[] }>("/planograms");
export const getPlanogram = (id: string) =>
    apiFetch<{ data: PlanogramDetail }>(`/planograms/${encodeURIComponent(id)}`);

// ── Escritura (el backend deduce el retailer del token y valida todo)

/** Alta de producto: multipart con name, ean, category, sku?, enabled y image? */
export const createProduct = (form: FormData) =>
    apiFetch<{ data: { id: string; name: string } }>("/products", { method: "POST", body: form });

export const updateProduct = (id: string, form: FormData) =>
    apiFetch<{ data: { id: string; name: string } }>(`/products/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: form,
    });

export const createPlanogram = (payload: { name: string; description?: string }) =>
    apiFetch<{ data: { id: string; name: string } }>("/planograms", {
        method: "POST",
        body: JSON.stringify(payload),
    });

export const updatePlanogram = (id: string, payload: PlanogramPayload) =>
    apiFetch<{ data: { id: string; name: string } }>(`/planograms/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
    });

export const updateDevice = (id: string, payload: DevicePayload) =>
    apiFetch<{ data: { id: string; name: string } }>(`/devices/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
    });

export const getInsights = (days: number) => apiFetch<{ data: Insights }>("/analytics", { query: { days } });
