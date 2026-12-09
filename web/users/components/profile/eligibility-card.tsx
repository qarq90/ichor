"use client";

import Link from "next/link";
import { CircleCheck, Clock } from "lucide-react";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Section } from "@/components/settings/section";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { useMyEligibility, useMyProfile } from "@/lib/queries/profile";
import { AvailabilityControl } from "./availability-control";
import { BloodGroupBadge } from "./blood-group-badge";

/**
 * "Can I donate yet?" (spec §2.2). The answer comes from the server's checkEligibility;
 * the page never works it out itself.
 */
export function EligibilityCard() {
    const eligibility = useMyEligibility();
    const profile = useMyProfile();
    const details = profile.data?.details;
    const donor = profile.data?.donor;
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;

    return (
        <Section
            title="Eligibility"
            action={
                <Link href="/eligibility" className="text-sm text-primary underline-offset-2 hover:underline">
                    Full checker
                </Link>
            }
        >
            {profile.isPending && <Skeleton className="mb-5 h-32 w-full rounded-2xl" />}
            {(details || donor) && (
                <div className="mb-5 space-y-4 border-b pb-5">
                    {details && profile.data && (
                        <BloodGroupBadge group={details.bloodGroup} status={profile.data.bloodGroupStatus} />
                    )}
                    {donor && <AvailabilityControl availability={donor.availability} openOffers={donor.openOffers} />}
                </div>
            )}
            {eligibility.isPending && <Skeleton className="h-16 w-full" />}
            {eligibility.isError && (
                <QueryProblem
                    error={eligibility.error}
                    onRetry={() => void eligibility.refetch()}
                    notConnected="Whether you can donate, and from when, will show here once the Haema API is connected."
                />
            )}
            {eligibility.isSuccess && (
                <div>
                    <p className="flex items-center gap-2.5 text-lg font-semibold">
                        {eligibility.data.canDonate ? (
                            <CircleCheck className="size-5 text-primary" aria-hidden="true" />
                        ) : (
                            <Clock className="size-5 text-muted-foreground" aria-hidden="true" />
                        )}
                        {eligibility.data.canDonate
                            ? "You can donate"
                            : eligibility.data.nextEligibleOn
                              ? `You can donate again from ${formatDate(new Date(`${eligibility.data.nextEligibleOn}T00:00:00`), display.dateFormat)}`
                              : "You can't donate at the moment"}
                    </p>
                    {eligibility.data.reasons.length > 0 && (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
                            {eligibility.data.reasons.map((reason) => (
                                <li key={reason}>{reason}</li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
                This is a guide, not medical advice. The blood bank checks again before you donate.
            </p>
        </Section>
    );
}
