import {
    Candy,
    Cookie,
    CupSoda,
    Leaf,
    ShoppingBasket,
    UtensilsCrossed,
    type LucideIcon,
} from "lucide-react";

import { TONES } from "@/lib/semantic-colors";

export type ProductCategory =
    | "drinks"
    | "meals"
    | "snacks"
    | "sweets"
    | "healthy"
    | "convenience";

export interface CategoryMeta {
    value: ProductCategory;
    label: string;
    icon: LucideIcon;
    /** Clases para <Badge variant="outline" /> */
    badge: string;
    /** Color de texto / ícono */
    text: string;
}

export const PRODUCT_CATEGORIES: CategoryMeta[] = [
    { value: "drinks", label: "Bebidas", icon: CupSoda, badge: TONES.info.badge, text: TONES.info.text },
    { value: "meals", label: "Comidas", icon: UtensilsCrossed, badge: TONES.warning.badge, text: TONES.warning.text },
    { value: "snacks", label: "Snacks", icon: Cookie, badge: TONES.violet.badge, text: TONES.violet.text },
    {
        value: "sweets",
        label: "Dulces",
        icon: Candy,
        badge: "bg-pink-500/15 text-pink-700 border-pink-600/30 dark:text-pink-400 dark:border-pink-500/30",
        text: "text-pink-700 dark:text-pink-400",
    },
    { value: "healthy", label: "Saludable", icon: Leaf, badge: TONES.success.badge, text: TONES.success.text },
    { value: "convenience", label: "Almacén", icon: ShoppingBasket, badge: TONES.neutral.badge, text: TONES.neutral.text },
];

export const categoryMeta = (value?: string | null): CategoryMeta =>
    PRODUCT_CATEGORIES.find((c) => c.value === value) ??
    PRODUCT_CATEGORIES[PRODUCT_CATEGORIES.length - 1];
