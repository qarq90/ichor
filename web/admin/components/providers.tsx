"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AccountSync } from "@/components/auth/account-sync";
import { DisplaySync } from "@/components/settings/display-sync";
import { Toaster } from "@/components/ui/sonner";
import { ApiNotConnectedError } from "@/lib/api/client";

/** App-wide client providers: TanStack Query for server data, toasts, and the account sync. */
export function Providers({ children }: { children: ReactNode }) {
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        staleTime: 30_000,
                        // A missing API won't appear on a retry, so don't wait for one.
                        retry: (count, error) => !(error instanceof ApiNotConnectedError) && count < 2,
                    },
                },
            }),
    );

    return (
        <QueryClientProvider client={queryClient}>
            <AccountSync />
            <DisplaySync />
            {children}
            <Toaster position="bottom-right" />
        </QueryClientProvider>
    );
}
