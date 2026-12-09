/**
 * Where to go after signing in. Clerk passes the page the user came from as
 * `redirect_url`; only same-site paths are allowed, so a crafted link can't send a
 * freshly signed-in user to another website.
 */
export function safeRedirect(value: string | null, fallback = "/"): string {
    if (!value) return fallback;
    try {
        const url = new URL(value, window.location.origin);
        if (url.origin !== window.location.origin) return fallback;
        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return fallback;
    }
}

/** Follows a URL that Clerk may have turned into a full address (for Safari's cookie rules). */
export function goTo(url: string, push: (href: string) => void) {
    if (url.startsWith("http")) window.location.href = url;
    else push(url);
}
