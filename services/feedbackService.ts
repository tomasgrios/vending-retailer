import { apiFetch } from "./apiClient";

export interface Feedback {
    count: number;
    average: number | null;
    foundAll: number | null;
    requests: { key: string; text: string; count: number; devices: string[] }[];
    comments: {
        id: string;
        rating: number;
        missing: string | null;
        wish: string | null;
        foundAll: boolean;
        device: string | null;
        createdAt: string;
    }[];
}

export const getFeedback = (deviceId?: string) => apiFetch<{ data: Feedback }>("/feedback", { query: { deviceId } });
export const markHandled = (key: string) => apiFetch("/feedback/handled", { method: "POST", body: JSON.stringify({ key }) });
