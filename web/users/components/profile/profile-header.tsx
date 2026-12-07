"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { BLOOD_GROUPS, type BloodGroup } from "@haema/shared";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProfile } from "@/lib/queries/profile";
import type { BloodGroupStatus } from "@/types/profile";
import { AvailabilityControl } from "./availability-control";

/** Two initials from the name, or the email's first letter. */
function initialsOf(name: string | null, email: string | undefined) {
    const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
    if (words.length) return words.slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    return email?.[0]?.toUpperCase() ?? "?";
}

/** Photo and name from Clerk (D14), then blood group and availability from Haema (§2.1). */
export function ProfileHeader() {
    const { user, isLoaded } = useUser();
    const clerk = useClerk();
    const profile = useMyProfile();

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

                {profile.isSuccess && (
                    <div className="flex flex-wrap items-center gap-6 md:justify-end">
                        <BloodGroupBadge
                            group={profile.data.details.bloodGroup}
                            status={profile.data.bloodGroupStatus}
                        />
                        {profile.data.donor && (
                            <AvailabilityControl
                                availability={profile.data.donor.availability}
                                openOffers={profile.data.donor.openOffers}
                            />
                        )}
                    </div>
                )}
                {profile.isPending && <Skeleton className="h-16 w-56" />}
            </div>
            {profile.isError && (
                <QueryProblem
                    error={profile.error}
                    onRetry={() => void profile.refetch()}
                    notConnected="Your blood group and availability will show here once the Haema API is connected."
                    className="mt-6"
                />
            )}
        </section>
    );
}

function BloodGroupBadge({ group, status }: { group: BloodGroup | "unknown"; status: BloodGroupStatus }) {
    const known = (BLOOD_GROUPS as readonly string[]).includes(group);
    return (
        <div className="flex items-center gap-3">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-xl font-bold text-primary">
                {known ? group : "?"}
            </span>
            <div className="text-sm">
                <p className="font-medium">{known ? "Blood group" : "Blood group unknown"}</p>
                <p className="text-muted-foreground">
                    {status.kind === "confirmed" ? `Confirmed by ${status.bankName}` : "Self-reported"}
                </p>
            </div>
        </div>
    );
}
