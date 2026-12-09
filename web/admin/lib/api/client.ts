/** The Haema API's base URL. Empty until the API is deployed. */
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

/** Every REST route lives under this prefix (CLAUDE.md §6). */
const API_PREFIX = "/api/v1";

/**
 * The API, or this part of it, doesn't exist yet: no URL is configured, or the server
 * answers 404/501 for the route. Screens show a "not connected yet" state for it.
 */
export class ApiNotConnectedError extends Error {
    constructor(path: string) {
        super(`The Haema API doesn't serve ${path} yet.`);
        this.name = "ApiNotConnectedError";
    }
}

/** The API answered with an error; `status` is the HTTP status. */
export class ApiError extends Error {
    constructor(
        readonly status: number,
        message: string,
    ) {
        super(message);
        this.name = "ApiError";
    }
}

/**
 * Calls the Haema API with the user's Clerk session token. Never log the token or the
 * response body: they can hold personal and medical details.
 */
export async function apiFetch<T>(
    path: string,
    { token, ...init }: RequestInit & { token: string | null },
): Promise<T> {
    if (!API_URL) throw new ApiNotConnectedError(path);

    const headers = new Headers(init.headers);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body) headers.set("Content-Type", "application/json");

    const res = await fetch(`${API_URL}${API_PREFIX}${path}`, { ...init, headers });
    if (res.status === 404 || res.status === 501) throw new ApiNotConnectedError(path);
    if (!res.ok) throw new ApiError(res.status, `The request failed (${res.status}).`);
    // Successful responses are { data: T } (CLAUDE.md §6); callers get T.
    return ((await res.json()) as { data: T }).data;
}
