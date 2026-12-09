"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

/** Two initials from the name, or the email's first letter. */
function initialsOf(name: string | null, email: string | undefined) {
    const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
    if (words.length) return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    return email?.[0]?.toUpperCase() ?? "?";
}

/** Photo and name from Clerk (D14). Blood group and availability sit in the Eligibility card. */
export function ProfileHeader() {
    const { user, isLoaded } = useUser();
    const clerk = useClerk();

    if (!isLoaded || !user) {
        return (
            <div className="flex items-center gap-5 rounded-2xl border bg-card p-6" aria-busy="true">
                <Skeleton className="size-20 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-32" />
                </div>
            </div>
        );
    }

    const name = user.fullName || user.firstName;
    const email = user.primaryEmailAddress?.emailAddress;
    const linkClass = "cursor-pointer text-primary underline-offset-2 hover:underline";

    return (
        <section aria-label="Your profile" className="rounded-2xl border bg-card px-5 py-6 sm:px-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-5">
                    <Avatar className="size-20">
                        {user.hasImage && <AvatarImage src={user.imageUrl} alt="" />}
                        <AvatarFallback className="text-xl font-semibold text-foreground/70">
                            {initialsOf(name, email)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <p className="truncate text-2xl font-semibold tracking-tight">{name ?? "Add your name"}</p>
                        {email && <p className="mt-0.5 truncate text-sm text-muted-foreground">{email}</p>}
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <button type="button" onClick={() => clerk.openUserProfile()} className={linkClass}>
                                {user.hasImage ? "Change photo" : "Add photo"}
                            </button>
                            <button type="button" onClick={() => clerk.openUserProfile()} className={linkClass}>
                                Edit name
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
