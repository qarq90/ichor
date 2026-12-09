"use client";

import Link from "next/link";
import { useAuth, useClerk } from "@clerk/nextjs";
import { LogIn, LogOut } from "lucide-react";

/**
 * Signs the user out and returns them to the home page. When nobody is signed in it
 * becomes a link to the sign-in page instead.
 */
export function LogoutButton({ className }: { className?: string }) {
    const { isLoaded, isSignedIn } = useAuth();
    const { signOut } = useClerk();

    // Holds the button's place until Clerk knows who is signed in, so nothing jumps.
    if (!isLoaded) return <span aria-hidden="true" className="size-8 shrink-0" />;

    if (!isSignedIn) {
        return (
            <Link href="/sign-in" aria-label="Sign in" title="Sign in" className={className}>
                <LogIn className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            </Link>
        );
    }

    return (
        <button
            type="button"
            onClick={() => signOut({ redirectUrl: "/" })}
            aria-label="Log out"
            title="Log out"
            className={className}
        >
            <LogOut className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
    );
}
