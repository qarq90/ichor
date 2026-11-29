"use client";

import { useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { apiFetch, apiFetchBlob, apiFetchPage, type ApiFetchOptions } from "./api";

type Options = Omit<ApiFetchOptions, "token">;

/** API helpers bound to the current Clerk session token. */
export function useApiClient() {
  const { getToken } = useAuth();
  return useMemo(
    () => ({
      json: async <T,>(path: string, options: Options = {}) => apiFetch<T>(path, { ...options, token: await getToken() }),
      page: async <T,>(path: string, options: Options = {}) =>
        apiFetchPage<T>(path, { ...options, token: await getToken() }),
      blob: async (path: string, options: Options = {}) => apiFetchBlob(path, { ...options, token: await getToken() }),
    }),
    [getToken],
  );
}

/** Shorthand for the common JSON case. */
export function useApi() {
  return useApiClient().json;
}
