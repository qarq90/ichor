"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AddInventoryInput,
  AdminAppointmentDTO,
  AdminRequestDTO,
  AdminRequestDetailDTO,
  BloodBankDTO,
  DashboardDTO,
  DiscardInventoryInput,
  DonorDirectoryEntryDTO,
  InventoryUnitDTO,
  IssueInventoryInput,
  MeDTO,
  RecordDonationInput,
  RecordedDonationDTO,
  ReserveUnitsInput,
  ReviewRequestInput,
  SetAppointmentStatusInput,
} from "@haema/shared";
import { useApiClient } from "../use-api";

export const adminKeys = {
  me: ["me"] as const,
  banks: ["banks"] as const,
  dashboard: ["admin", "dashboard"] as const,
  inventory: ["admin", "inventory"] as const,
  requests: ["admin", "requests"] as const,
  appointments: ["admin", "appointments"] as const,
  donors: ["admin", "donors"] as const,
};

/** Builds a query string, dropping empty values. */
export function qs(params: Record<string, string | number | boolean | null | undefined>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function useMe() {
  const api = useApiClient();
  return useQuery({ queryKey: adminKeys.me, queryFn: ({ signal }) => api.json<MeDTO>("/me", { signal }) });
}

/** All banks (for selectors). */
export function useBanks() {
  const api = useApiClient();
  return useQuery({
    queryKey: adminKeys.banks,
    queryFn: ({ signal }) => api.page<BloodBankDTO>("/blood-banks?pageSize=50", { signal }),
    staleTime: 5 * 60_000,
  });
}

export function useDashboard(bankId: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.dashboard, bankId],
    queryFn: ({ signal }) => api.json<DashboardDTO>(`/admin/dashboard${qs({ bankId })}`, { signal }),
  });
}

export type InventoryFilters = {
  bankId: string | null;
  bloodGroup: string | null;
  component: string | null;
  status: string | null;
  expiringWithinDays: number | null;
  page: number;
};

export function useInventory(f: InventoryFilters) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.inventory, f],
    queryFn: ({ signal }) => api.page<InventoryUnitDTO>(`/admin/inventory${qs(f)}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useRequests(f: { status: string | null; urgency: string | null; page: number }) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.requests, "list", f],
    queryFn: ({ signal }) => api.page<AdminRequestDTO>(`/admin/requests${qs(f)}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useRequest(id: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.requests, "detail", id],
    queryFn: ({ signal }) => api.json<AdminRequestDetailDTO>(`/admin/requests/${id}`, { signal }),
  });
}

export function useAppointments(f: { date: string; bankId: string | null; status: string | null; page: number }) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.appointments, f],
    queryFn: ({ signal }) => api.page<AdminAppointmentDTO>(`/admin/appointments${qs(f)}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

export type DonorFilters = {
  bloodGroup: string | null;
  city: string | null;
  eligible: string | null;
  available: string | null;
  q: string | null;
  userId?: string | null;
  page: number;
};

export function useDonors(f: DonorFilters) {
  const api = useApiClient();
  return useQuery({
    queryKey: [...adminKeys.donors, f],
    queryFn: ({ signal }) => api.page<DonorDirectoryEntryDTO>(`/admin/donors${qs(f)}`, { signal }),
    placeholderData: keepPreviousData,
  });
}

/** Admin writes touch several views at once; refresh every admin query afterwards. */
function useAdminMutation<I, O>(fn: (input: I) => Promise<O>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () => void queryClient.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useAddInventory() {
  const api = useApiClient();
  return useAdminMutation((input: AddInventoryInput) => api.json<{ added: number }>("/admin/inventory", { method: "POST", body: input }));
}
export function useIssueInventory() {
  const api = useApiClient();
  return useAdminMutation((input: IssueInventoryInput) =>
    api.json<{ issued: InventoryUnitDTO[] }>("/admin/inventory/issue", { method: "POST", body: input }),
  );
}
export function useDiscardInventory() {
  const api = useApiClient();
  return useAdminMutation((input: DiscardInventoryInput) =>
    api.json<{ discarded: number }>("/admin/inventory/discard", { method: "POST", body: input }),
  );
}
export function useReviewRequest(id: string) {
  const api = useApiClient();
  return useAdminMutation((input: ReviewRequestInput) =>
    api.json<AdminRequestDetailDTO>(`/admin/requests/${id}/review`, { method: "POST", body: input }),
  );
}
export function useReserveUnits(id: string) {
  const api = useApiClient();
  return useAdminMutation((input: ReserveUnitsInput) =>
    api.json<AdminRequestDetailDTO>(`/admin/requests/${id}/reserve`, { method: "POST", body: input }),
  );
}
export function useReleaseUnits(id: string) {
  const api = useApiClient();
  return useAdminMutation(() => api.json<AdminRequestDetailDTO>(`/admin/requests/${id}/release`, { method: "POST" }));
}
export function useFulfilRequest(id: string) {
  const api = useApiClient();
  return useAdminMutation(() => api.json<AdminRequestDetailDTO>(`/admin/requests/${id}/fulfil`, { method: "POST" }));
}
export function useRecordDonation() {
  const api = useApiClient();
  return useAdminMutation((input: RecordDonationInput) =>
    api.json<RecordedDonationDTO>("/admin/donations", { method: "POST", body: input }),
  );
}
export function useSetAppointmentStatus() {
  const api = useApiClient();
  return useAdminMutation(({ id, ...input }: SetAppointmentStatusInput & { id: string }) =>
    api.json<AdminAppointmentDTO>(`/admin/appointments/${id}/status`, { method: "POST", body: input }),
  );
}

/** Opens a request's decrypted requisition (admins may read any; the API checks). */
export function useOpenDocument() {
  const api = useApiClient();
  return useMutation({
    mutationFn: async (requestId: string) => {
      const tab = window.open("", "_blank");
      try {
        const url = URL.createObjectURL(await api.blob(`/requests/${requestId}/document`));
        if (tab) tab.location.href = url;
        else window.location.href = url;
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } catch (err) {
        tab?.close();
        throw err;
      }
    },
  });
}
