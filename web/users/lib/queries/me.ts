"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import type { AvailabilityInput, DonorProfileDTO, DonorProfileInput, MeDTO } from "@haema/shared";
import { useApi } from "../use-api";
import { useSocket } from "@/context/socket-context";

export const meKeys = {
  all: ["me"] as const,
};

export function useMe() {
  const api = useApi();
  const { isSignedIn } = useAuth();
  return useQuery({
    queryKey: meKeys.all,
    queryFn: ({ signal }) => api<MeDTO>("/me", { signal }),
    enabled: !!isSignedIn,
  });
}

function useUpdateProfileCache() {
  const queryClient = useQueryClient();
  return (profile: DonorProfileDTO) =>
    queryClient.setQueryData<MeDTO>(meKeys.all, (me) => (me ? { ...me, profile } : me));
}

export function useSaveProfile() {
  const api = useApi();
  const updateCache = useUpdateProfileCache();
  const queryClient = useQueryClient();
  const { refreshRooms } = useSocket();
  return useMutation({
    mutationFn: (input: DonorProfileInput) => api<DonorProfileDTO>("/me/profile", { method: "PUT", body: input }),
    onSuccess: (profile) => {
      updateCache(profile);
      // Blood group / city / location may have changed: new rooms, new feed.
      refreshRooms();
      void queryClient.invalidateQueries({ queryKey: ["requests"] });
    },
  });
}

export function useSetAvailability() {
  const api = useApi();
  const updateCache = useUpdateProfileCache();
  const { refreshRooms } = useSocket();
  return useMutation({
    mutationFn: (input: AvailabilityInput) =>
      api<DonorProfileDTO>("/me/availability", { method: "PATCH", body: input }),
    onSuccess: (profile) => {
      updateCache(profile);
      // Unavailable donors leave the donor alert rooms.
      refreshRooms();
    },
  });
}
