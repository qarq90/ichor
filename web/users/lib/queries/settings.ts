"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { NotificationSettings, PrivacySettings } from "@haema/shared";
import { useApi } from "@/lib/api/use-api";

export const settingsKeys = {
    notifications: ["me", "settings", "notifications"] as const,
    privacy: ["me", "settings", "privacy"] as const,
};

export function useNotificationSettings() {
    const api = useApi();
    return useQuery({
        queryKey: settingsKeys.notifications,
        queryFn: () => api<NotificationSettings>("/me/settings/notifications"),
    });
}

export function usePrivacySettings() {
    const api = useApi();
    return useQuery({
        queryKey: settingsKeys.privacy,
        queryFn: () => api<PrivacySettings>("/me/settings/privacy"),
    });
}

export function useSaveNotificationSettings() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: NotificationSettings) =>
            api<NotificationSettings>("/me/settings/notifications", {
                method: "PUT",
                body: JSON.stringify(body),
            }),
        onSuccess: (saved) => queryClient.setQueryData(settingsKeys.notifications, saved),
    });
}

export function useSavePrivacySettings() {
    const api = useApi();
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body: PrivacySettings) =>
            api<PrivacySettings>("/me/settings/privacy", { method: "PUT", body: JSON.stringify(body) }),
        onSuccess: (saved) => queryClient.setQueryData(settingsKeys.privacy, saved),
    });
}
