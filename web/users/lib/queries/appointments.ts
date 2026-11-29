"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { AppointmentDTO, BankSlotsDTO, CreateAppointmentInput } from "@haema/shared";
import { useApiClient } from "../use-api";

export const appointmentKeys = {
  all: ["appointments"] as const,
  mine: (page: number) => ["appointments", "mine", page] as const,
  // Slot counts change when anyone books, so they live under the same family.
  slots: (bankId: string, date: string) => ["appointments", "slots", bankId, date] as const,
};

export function useBankSlots(bankId: string | null, date: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: appointmentKeys.slots(bankId ?? "", date ?? ""),
    queryFn: ({ signal }) => api.json<BankSlotsDTO>(`/blood-banks/${bankId}/slots?date=${date}`, { signal }),
    enabled: !!bankId && !!date,
    staleTime: 10_000,
  });
}

export function useMyAppointments(page: number) {
  const api = useApiClient();
  return useQuery({
    queryKey: appointmentKeys.mine(page),
    queryFn: ({ signal }) => api.page<AppointmentDTO>(`/appointments/mine?page=${page}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

function useInvalidateAppointments() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: appointmentKeys.all });
}

export function useBookAppointment() {
  const api = useApiClient();
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: (input: CreateAppointmentInput) =>
      api.json<AppointmentDTO>("/appointments", { method: "POST", body: input }),
    // Also refresh on failure: a SLOT_FULL error means the counts on screen are stale.
    onSettled: invalidate,
  });
}

export function useCancelAppointment() {
  const api = useApiClient();
  const invalidate = useInvalidateAppointments();
  return useMutation({
    mutationFn: (id: string) => api.json<AppointmentDTO>(`/appointments/${id}/cancel`, { method: "POST" }),
    onSuccess: invalidate,
  });
}
