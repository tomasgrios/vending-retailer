import { apiFetch } from "./apiClient";

export interface Totals {
    salesCount: number;
    gross: number;
    discounts: number;
    forgiven: number;
    refunds: number;
    commission: number;
    net: number;
}

export interface Payout extends Totals {
    id: string;
    commissionPercent: number;
    status: "pending" | "paid";
    reference: string | null;
    createdAt: string;
    paidAt: string | null;
}

export interface SaleLine {
    id: string;
    code: string;
    device: string | null;
    date: string | null;
    amount: number;
    corrected?: boolean;
}

export interface Billing {
    retailer: { currency: string };
    terms: { commissionPercent: number; discountsPaidBy: "platform" | "retailer" };
    pending: Totals;
    awaitingCustomer: number;
    sales: SaleLine[];
    payouts: Payout[];
}

export interface PayoutDetail extends Payout {
    retailer: { currency: string };
    sales: SaleLine[];
    refundLines: { id: string; code: string; amount: number; date: string }[];
}

export const getBilling = () => apiFetch<{ data: Billing }>("/billing");
export const getPayout = (id: string) => apiFetch<{ data: PayoutDetail }>(`/billing/${id}`);
