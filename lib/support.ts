import type { Tone } from "@/lib/semantic-colors";
import type { SupportStatus } from "@/services/supportService";

export const SUPPORT_CATEGORIES = [
    { value: "machine", label: "Una máquina" },
    { value: "billing", label: "Cobros y ventas" },
    { value: "catalog", label: "Productos" },
    { value: "account", label: "Mi cuenta" },
    { value: "other", label: "Otra cosa" },
];

export const SUPPORT_STATUS: Record<SupportStatus, { label: string; tone: Tone }> = {
    open: { label: "Esperando a Vending", tone: "warning" },
    answered: { label: "Respondida", tone: "info" },
    closed: { label: "Cerrada", tone: "neutral" },
};
