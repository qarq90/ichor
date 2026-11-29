"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { BloodBankDTO, BloodBankDetailDTO, BloodGroup } from "@haema/shared";
import { useApiClient } from "../use-api";

export type BankSearchParams = {
  point: { latitude: number; longitude: number } | null;
  bloodGroup: BloodGroup | null;
  page: number;
};

export const bankKeys = {
  all: ["blood-banks"] as const,
  search: (p: BankSearchParams) => ["blood-banks", "search", p] as const,
  detail: (id: string) => ["blood-banks", "detail", id] as const,
};

// ~1 km precision: enough to sort banks, and the API never needs the exact spot.
const coarse = (n: number) => n.toFixed(2);

export function useBloodBanks(params: BankSearchParams) {
  const api = useApiClient();
  return useQuery({
    queryKey: bankKeys.search(params),
    queryFn: ({ signal }) => {
      const qs = new URLSearchParams({ page: String(params.page), pageSize: "50" });
      if (params.point) {
        qs.set("lat", coarse(params.point.latitude));
        qs.set("lng", coarse(params.point.longitude));
      }
      if (params.bloodGroup) qs.set("bloodGroup", params.bloodGroup);
      return api.page<BloodBankDTO>(`/blood-banks?${qs.toString()}`, { signal });
    },
    placeholderData: keepPreviousData,
  });
}

export function useBloodBank(id: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: bankKeys.detail(id),
    queryFn: ({ signal }) => api.json<BloodBankDetailDTO>(`/blood-banks/${id}`, { signal }),
  });
}
