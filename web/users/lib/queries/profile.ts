"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Availability, MyDetails } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";
import type {
    DonationRecord,
    MyEligibility,
    MyProfile,
    MyRequestSummary,
    Page,
} from "@/types/profile";

export const profileKeys = {
    profile: ["me", "profile"] as const,
    eligibility: ["me", "eligibility"] as const,
    donations: (page: number) => ["me", "donations", page] as const,
    requests: ["me", "requests"] as const,
};

/** `enabled: false` skips the request, e.g. on a public page before sign-in. */
export function useMyProfile({ enabled = true }: { enabled?: boolean } = {}) {
    const api = useApi();
    return useQuery({ queryKey: profileKeys.profile, queryFn: () => api<MyProfile>("/me/profile"), enabled });
}

/** Saves "My details"; eligibility is worked out again from the new values. */
export function useSaveMyDetails() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: MyDetails) =>
            api<MyProfile>("/me/profile/details", { method: "PUT", body: JSON.stringify(body) }),
        onSuccess: (saved) => {
            queryClient.setQueryData(profileKeys.profile, saved);
            void queryClient.invalidateQueries({ queryKey: profileKeys.eligibility });
        },
    });
}

/** The availability switch saves at once (spec P1). */
export function useSaveAvailability() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: Availability) =>
            api<MyProfile>("/me/profile/availability", { method: "PUT", body: JSON.stringify(body) }),
        onSuccess: (saved) => queryClient.setQueryData(profileKeys.profile, saved),
    });
}

export function useMyEligibility() {
    const api = useApi();
    return useQuery({
        queryKey: profileKeys.eligibility,
        queryFn: () => api<MyEligibility>("/me/eligibility"),
    });
}

export function useMyDonations(page = 1) {
    const api = useApi();
    return useQuery({
        queryKey: profileKeys.donations(page),
        queryFn: () => api<Page<DonationRecord>>(`/me/donations?page=${page}`),
    });
}

export function useMyRequests() {
    const api = useApi();
    return useQuery({
        queryKey: profileKeys.requests,
        queryFn: () => api<MyRequestSummary[]>("/me/requests"),
    });
}
