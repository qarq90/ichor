import { PlugZap, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiNotConnectedError } from "@/lib/api/client";
import { cn } from "@/lib/utils";

/**
 * Says plainly that a part of the page has no data source yet, instead of showing
 * made-up data. Shown while the Haema API (or this route of it) doesn't exist.
 */
export function NotConnected({
    title = "Not connected yet",
    description,
    className,
}: {
    title?: string;
    description: string;
    className?: string;
}) {
    return (
        <div
            role="status"
            className={cn(
                "flex items-start gap-3 rounded-2xl border border-dashed bg-muted/60 px-4 py-3.5 text-sm",
                className,
            )}
        >
            <PlugZap className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div>
                <p className="font-medium">{title}</p>
                <p className="mt-0.5 leading-6 text-muted-foreground">{description}</p>
            </div>
        </div>
    );
}

/** The right notice for a failed query: not connected yet, or couldn't reach the API. */
export function QueryProblem({
    error,
    notConnected,
    onRetry,
    className,
}: {
    error: Error;
    /** What will appear here once the API is connected. */
    notConnected: string;
    onRetry: () => void;
    className?: string;
}) {
    if (error instanceof ApiNotConnectedError) {
        return <NotConnected description={notConnected} className={className} />;
    }
    return (
        <div
            role="alert"
            className={cn(
                "flex flex-wrap items-center gap-3 rounded-2xl border bg-muted/60 px-4 py-3.5 text-sm",
                className,
            )}
        >
            <WifiOff className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <p className="flex-1">
                We couldn&apos;t reach Haema just now. Try again in a moment.
            </p>
            <Button variant="outline" size="sm" onClick={onRetry}>
                <RefreshCw aria-hidden="true" />
                Try again
            </Button>
        </div>
    );
}
