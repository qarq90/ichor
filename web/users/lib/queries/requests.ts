"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  BloodRequestDTO,
  BloodRequestDetailDTO,
  CreateBloodRequestInput,
  PublicBloodRequestDTO,
} from "@haema/shared";
import { useApiClient } from "../use-api";

export const requestKeys = {
  all: ["requests"] as const,
  mine: (page: number) => ["requests", "mine", page] as const,
  feed: (page: number) => ["requests", "feed", page] as const,
  detail: (id: string) => ["requests", "detail", id] as const,
};

export function useMyRequests(page: number) {
  const api = useApiClient();
  return useQuery({
    queryKey: requestKeys.mine(page),
    queryFn: ({ signal }) => api.page<BloodRequestDTO>(`/requests/mine?page=${page}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useFeed(page: number, enabled: boolean) {
  const api = useApiClient();
  return useQuery({
    queryKey: requestKeys.feed(page),
    queryFn: ({ signal }) => api.page<PublicBloodRequestDTO>(`/requests/feed?page=${page}`, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useRequestDetail(id: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: requestKeys.detail(id),
    queryFn: ({ signal }) => api.json<BloodRequestDetailDTO>(`/requests/${id}`, { signal }),
  });
}

/** Any request change can affect lists and detail; invalidate the whole family. */
function useInvalidateRequests() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: requestKeys.all });
}

export function useCreateRequest() {
  const api = useApiClient();
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (input: CreateBloodRequestInput) =>
      api.json<BloodRequestDTO>("/requests", { method: "POST", body: input }),
    onSuccess: invalidate,
  });
}

export function useUploadRequestDocument() {
  const api = useApiClient();
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: ({ id, file }: { id: string; file: File }) =>
      api.json<BloodRequestDTO>(`/requests/${id}/document`, { method: "PUT", file }),
    onSuccess: invalidate,
  });
}

export function useCancelRequest() {
  const api = useApiClient();
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (id: string) => api.json<BloodRequestDTO>(`/requests/${id}/cancel`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

export function useRespondToRequest() {
  const api = useApiClient();
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (id: string) => api.json<PublicBloodRequestDTO>(`/requests/${id}/responses`, { method: "POST" }),
    onSuccess: invalidate,
  });
}

export function useWithdrawResponse() {
  const api = useApiClient();
  const invalidate = useInvalidateRequests();
  return useMutation({
    mutationFn: (id: string) =>
      api.json<PublicBloodRequestDTO>(`/requests/${id}/responses/mine`, { method: "DELETE" }),
    onSuccess: invalidate,
  });
}

/** Fetches the decrypted document with the session token and opens it in a new tab. */
export function useOpenRequestDocument() {
  const api = useApiClient();
  return useMutation({
    mutationFn: async (id: string) => {
      // Open the tab synchronously (inside the click) so popup blockers allow it.
      const tab = window.open("", "_blank");
      try {
        const blob = await api.blob(`/requests/${id}/document`);
        const url = URL.createObjectURL(blob);
        if (tab) tab.location.href = url;
        else window.location.href = url;
        // Give the tab time to load before revoking.
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } catch (err) {
        tab?.close();
        throw err;
      }
    },
  });
}
