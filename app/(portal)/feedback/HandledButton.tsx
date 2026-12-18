"use client";

import { useTransition } from "react";
import { Check } from "lucide-react";

import { handleRequest } from "@/app/actions/feedbackActions";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

export function HandledButton({ requestKey }: { requestKey: string }) {
    const [pending, startTransition] = useTransition();
    return (
        <Button
            size="sm"
            variant="outline"
            disabled={pending}
            onClick={() =>
                startTransition(async () => {
                    const result = await handleRequest(requestKey);
                    if (!result.success) toast.add({ title: "No se pudo guardar", type: "error" });
                })
            }
        >
            <Check />
            Ya lo sumé
        </Button>
    );
}
