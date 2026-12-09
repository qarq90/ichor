"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HealthAnswersInput } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";
import { profileKeys } from "@/lib/queries/profile";
import type { HealthCheck } from "@/types/health";

export const healthKeys = {
    check: (clerkUserId: string | null | undefined) => ["me", "health-check", clerkUserId] as const,
};

/** The signed-in person's latest health check; null if they haven't done it. */
export function useHealthCheck() {
    const { userId } = useAuth();
    const api = useApi();
    return useQuery({
        queryKey: healthKeys.check(userId),
        queryFn: () => api<HealthCheck | null>("/me/health-questionnaire"),
        enabled: !!userId,
    });
}

/** Saves the answers; the server works out the result and sends it back. */
export function useSaveHealthCheck() {
    const { userId } = useAuth();
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: HealthAnswersInput) =>
            api<HealthCheck>("/me/health-questionnaire", { method: "PUT", body: JSON.stringify(body) }),
        onSuccess: (saved) => {
            queryClient.setQueryData(healthKeys.check(userId), saved);
            // My details fills in blood group and gender from these answers, and eligibility uses the result.
            void queryClient.invalidateQueries({ queryKey: profileKeys.profile });
            void queryClient.invalidateQueries({ queryKey: profileKeys.eligibility });
        },
    });
}
