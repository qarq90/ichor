"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { BloodGroup, ContactMessageStatus, StaffNotificationSettings } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";
import type { AuditEntry, ContactInbox, DonorDetail, DonorRow, Paged, StaffMe } from "@/types/admin";

export const adminKeys = {
    me: ["admin", "me"] as const,
    messages: (status: ContactMessageStatus | "all", page: number) => ["admin", "messages", status, page] as const,
    donors: (filters: DonorFilters) => ["admin", "donors", filters] as const,
    donor: (id: string) => ["admin", "donor", id] as const,
    notifications: ["admin", "settings", "notifications"] as const,
    audit: (page: number) => ["admin", "audit", page] as const,
};

export type DonorFilters = { q: string; bloodGroup: BloodGroup | ""; city: string; page: number };

export function useStaffMe() {
    const api = useApi();
    return useQuery({ queryKey: adminKeys.me, queryFn: () => api<StaffMe>("/admin/me") });
}

export function useContactMessages(status: ContactMessageStatus | "all", page: number) {
    const api = useApi();
    const query = new URLSearchParams({ page: String(page) });
    if (status !== "all") query.set("status", status);
    return useQuery({
        queryKey: adminKeys.messages(status, page),
        queryFn: () => api<ContactInbox>(`/admin/contact-messages?${query}`),
        placeholderData: keepPreviousData,
    });
}

export function useSetMessageStatus() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: ContactMessageStatus }) =>
            api<{ id: string; status: ContactMessageStatus }>(`/admin/contact-messages/${id}`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            }),
        onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["admin", "messages"] }),
    });
}

export function useDonors(filters: DonorFilters) {
    const api = useApi();
    const query = new URLSearchParams({ page: String(filters.page) });
    if (filters.q.trim()) query.set("q", filters.q.trim());
    if (filters.bloodGroup) query.set("bloodGroup", filters.bloodGroup);
    if (filters.city.trim()) query.set("city", filters.city.trim());
    return useQuery({
        queryKey: adminKeys.donors(filters),
        queryFn: () => api<Paged<DonorRow> & { total: number }>(`/admin/donors?${query}`),
        placeholderData: keepPreviousData,
    });
}

export function useDonor(id: string) {
    const api = useApi();
    return useQuery({ queryKey: adminKeys.donor(id), queryFn: () => api<DonorDetail>(`/admin/donors/${id}`) });
}

export function useStaffNotifications() {
    const api = useApi();
    return useQuery({
        queryKey: adminKeys.notifications,
        queryFn: () => api<StaffNotificationSettings>("/admin/settings/notifications"),
    });
}

export function useSaveStaffNotifications() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: StaffNotificationSettings) =>
            api<StaffNotificationSettings>("/admin/settings/notifications", { method: "PUT", body: JSON.stringify(body) }),
        onSuccess: (saved) => {
            queryClient.setQueryData(adminKeys.notifications, saved);
            void queryClient.invalidateQueries({ queryKey: ["admin", "audit"] });
        },
    });
}

export function useMyAudit(page: number) {
    const api = useApi();
    return useQuery({
        queryKey: adminKeys.audit(page),
        queryFn: () => api<Paged<AuditEntry>>(`/admin/audit?page=${page}`),
        placeholderData: keepPreviousData,
    });
}
