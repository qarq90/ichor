// Same client as web/users/lib/api.ts (apps may not import each other; keep them in step).
import type { Paginated } from "@haema/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiFetchOptions = {
  token: string | null;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** JSON body. */
  body?: unknown;
  /** Raw body (e.g. a file); sent with its own Content-Type. */
  file?: Blob;
  signal?: AbortSignal;
};

async function request(path: string, { token, method = "GET", body, file, signal }: ApiFetchOptions) {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (file) headers["Content-Type"] = file.type || "application/octet-stream";
  else if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method,
    signal,
    headers,
    body: file ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });

  if (!res.ok) {
    const json: unknown = await res.json().catch(() => null);
    const err = (json as { error?: { code?: string; message?: string; details?: unknown } } | null)?.error;
    throw new ApiError(res.status, err?.code ?? "HTTP_ERROR", err?.message ?? `Request failed (${res.status})`, err?.details);
  }
  return res;
}

/** Calls the Haema API and unwraps `{ data }`; throws ApiError for `{ error }` responses. */
export async function apiFetch<T>(path: string, options: ApiFetchOptions): Promise<T> {
  const res = await request(path, options);
  return ((await res.json()) as { data: T }).data;
}

/** For paginated endpoints: returns `{ data, meta }` as sent. */
export async function apiFetchPage<T>(path: string, options: ApiFetchOptions): Promise<Paginated<T>> {
  const res = await request(path, options);
  return (await res.json()) as Paginated<T>;
}

/** For binary endpoints (documents). */
export async function apiFetchBlob(path: string, options: ApiFetchOptions): Promise<Blob> {
  const res = await request(path, options);
  return res.blob();
}
