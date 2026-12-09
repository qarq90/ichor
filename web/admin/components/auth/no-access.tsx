"use client";

import { useClerk } from "@clerk/nextjs";
import { ShieldX } from "lucide-react";
import { PageLayout } from "@/components/page-layout/page-layout";
import { Button } from "@/components/ui/button";

export function NoAccess() {
    const { signOut } = useClerk();
    return (
        <PageLayout title="No access">
            <div className="mt-10 max-w-xl rounded-2xl border bg-card px-6 py-8 sm:px-8">
                <ShieldX className="size-8 text-primary" aria-hidden="true" />
                <p className="mt-4 text-lg font-semibold">This app is for blood bank staff</p>
                <p className="mt-2 text-[15px] leading-7 text-muted-foreground">
                    Your account doesn&apos;t have staff access. If you should have it, ask your bank&apos;s
                    administrator. To donate or request blood, use the Haema app instead.
                </p>
                <Button className="mt-6" variant="outline" onClick={() => void signOut({ redirectUrl: "/sign-in" })}>
                    Sign out
                </Button>
            </div>
        </PageLayout>
    );
}
