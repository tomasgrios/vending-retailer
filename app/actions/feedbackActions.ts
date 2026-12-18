"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { markHandled } from "@/services/feedbackService";

export async function handleRequest(key: string) {
    try {
        await markHandled(key);
        revalidatePath("/feedback");
        return { success: true as const };
    } catch (error) {
        unstable_rethrow(error);
        return { success: false as const };
    }
}
