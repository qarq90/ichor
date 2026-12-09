"use client";

import { useMutation } from "@tanstack/react-query";
import type { ContactMessageInput } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";

/** Sends a Contact message. Works signed out too; the token is added when there is one. */
export function useSendContactMessage() {
    const api = useApi();
    return useMutation({
        mutationFn: (body: ContactMessageInput) =>
            api<{ id: string; receivedAt: string }>("/contact", { method: "POST", body: JSON.stringify(body) }),
    });
}
