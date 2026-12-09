"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { HandleSSOCallback } from "@clerk/nextjs";
import { LoaderCircle } from "lucide-react";
import { goTo, safeRedirect } from "@/lib/auth-redirect";

/** Finishes a "Continue with Google" sign-in, then goes where the user was heading. */
export function SsoCallback() {
    const router = useRouter();
    const params = useSearchParams();

    return (
        <div className="flex flex-col items-center gap-3 text-foreground/60">
            <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
            <p>Signing you in…</p>
            <HandleSSOCallback
                navigateToApp={({ decorateUrl }) =>
                    goTo(decorateUrl(safeRedirect(params.get("redirect_url"))), router.push)
                }
                navigateToSignIn={() => router.push("/sign-in")}
                navigateToSignUp={() => router.push("/sign-up")}
            />
        </div>
    );
}
