import { apiFetch } from "./apiClient";

export type SupportStatus = "open" | "answered" | "closed";

export interface SupportThread {
    id: string;
    number: number;
    subject: string;
    category: string;
    status: SupportStatus;
    unread: boolean;
    device: { id: string; name: string } | null;
    ticket: { id: string; number: number; status: string } | null;
    preview: string;
    updatedAt: string;
}

export interface SupportDetail extends SupportThread {
    messages: { id: string; author: "retailer" | "staff"; authorName: string; body: string; imageUrl: string | null; createdAt: string }[];
}

export const getThreads = () => apiFetch<{ data: { threads: SupportThread[]; unread: number } }>("/support");
export const getThread = (id: string) => apiFetch<{ data: SupportDetail }>(`/support/${id}`);
export const createThread = (form: FormData) => apiFetch<{ data: { id: string } }>("/support", { method: "POST", body: form });
export const replyThread = (id: string, form: FormData) => apiFetch(`/support/${id}`, { method: "POST", body: form });
export const closeThread = (id: string) => apiFetch(`/support/${id}/close`, { method: "POST" });
