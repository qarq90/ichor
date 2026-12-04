"use client";

import { LogOut } from "lucide-react";

/**
 * Signs the user out.
 * TODO(auth): Clerk isn't installed yet. Once it is, call `signOut()` from `useClerk()`
 * here (or wrap the button in Clerk's <SignOutButton>), and show it only when signed in.
 */
export function LogoutButton({ className }: { className?: string }) {
    return (
        <button type="button" aria-label="Log out" title="Log out" className={className}>
            <LogOut className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </button>
    );
}
