"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import type { DonationHistoryDTO, NotificationDTO, UnreadCountDTO } from "@haema/shared";
import { useApiClient } from "../use-api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (page: number) => ["notifications", "list", page] as const,
  unread: ["notifications", "unread"] as const,
};

export const donationKeys = { history: ["donations", "history"] as const };

export function useUnreadCount() {
  const api = useApiClient();
  const { isSignedIn } = useAuth();
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: ({ signal }) => api.json<UnreadCountDTO>("/me/notifications/unread-count", { signal }),
    enabled: !!isSignedIn,
  });
}

export function useNotifications(page: number) {
  const api = useApiClient();
  return useQuery({
    queryKey: notificationKeys.list(page),
    queryFn: ({ signal }) => api.page<NotificationDTO>(`/me/notifications?page=${page}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateNotifications() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: notificationKeys.all });
}

export function useMarkRead() {
  const api = useApiClient();
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: (id: string) => api.json<NotificationDTO>(`/me/notifications/${id}/read`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

export function useMarkAllRead() {
  const api = useApiClient();
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: () => api.json<UnreadCountDTO>("/me/notifications/read-all", { method: "POST" }),
    onSuccess: invalidate,
  });
}

export function useDonationHistory() {
  const api = useApiClient();
  return useQuery({
    queryKey: donationKeys.history,
    queryFn: ({ signal }) => api.json<DonationHistoryDTO>("/me/donations", { signal }),
  });
}
