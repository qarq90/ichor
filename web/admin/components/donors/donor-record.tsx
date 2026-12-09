"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BadgeCheck, CircleAlert, CircleCheck, Clock } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { EmptyState } from "@/components/empty-state/empty-state";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { PageLayout } from "@/components/page-layout/page-layout";
import { Section } from "@/components/settings/section";
import { Skeleton } from "@/components/ui/skeleton";
import { useFormatDate } from "@/hooks/use-format-date";
import { useDonor } from "@/lib/queries/admin";
import type { DonorDetail } from "@/types/admin";
import { EligibilityBadge } from "./eligibility-badge";

const GENDER_LABELS: Record<DonorDetail["gender"], string> = {
    male: "Male",
    female: "Female",
    other: "Other",
    prefer_not_to_say: "Not said",
};

const OUTCOME_COPY: Record<NonNullable<DonorDetail["healthCheck"]>["outcome"], string> = {
    ok: "Nothing in the health check stops them giving.",
    wait: "The health check found a reason to wait.",
    cannot_donate: "The health check found a reason they can't give.",
};

/** One donor's record for staff. Opening it is audited on the server. */
export function DonorRecord() {
    const { id } = useParams<{ id: string }>();
    const donor = useDonor(id);
    const back = (
        <Link href="/donors" className="inline-flex items-center gap-1.5 rounded text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/60">
            <ArrowLeft className="size-4" aria-hidden="true" /> All donors
        </Link>
    );

    if (donor.isPending) {
        return (
            <PageLayout title={<Skeleton className="h-9 w-56" />} meta={back}>
                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                    <Skeleton className="h-64 rounded-2xl" />
                    <Skeleton className="h-64 rounded-2xl" />
                </div>
            </PageLayout>
        );
    }
    if (donor.isError) {
        const missing = donor.error instanceof ApiError && donor.error.status === 404;
        return (
            <PageLayout title="Donor" meta={back}>
                <div className="mt-8">
                    {missing ? (
                        <EmptyState illustration="healthy-habit" size="sm" title="That donor doesn't exist" description="They may have deleted their account." />
                    ) : (
                        <QueryProblem
                            error={donor.error}
                            onRetry={() => void donor.refetch()}
                            notConnected="Donor records will open here once the Haema API is connected."
                        />
                    )}
                </div>
            </PageLayout>
        );
    }
    return <Record donor={donor.data} back={back} />;
}

function Record({ donor, back }: { donor: DonorDetail; back: React.ReactNode }) {
    const format = useFormatDate();
    const { eligibility } = donor;
    return (
        <PageLayout title={donor.name} meta={back}>
            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
                <Section title="Details">
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
                        <Fact label="Blood group">
                            <span className="inline-flex items-center gap-1.5 text-2xl font-semibold text-primary">
                                {donor.bloodGroup ?? "Unknown"}
                                {donor.bloodGroupConfirmed && <BadgeCheck className="size-5" aria-label="Confirmed by a blood bank" />}
                            </span>
                            <span className="block text-sm text-muted-foreground">
                                {donor.bloodGroupConfirmed ? "Confirmed by a bank" : "Self-reported"}
                            </span>
                        </Fact>
                        <Fact label="Age">{donor.age} years</Fact>
                        <Fact label="Gender">{GENDER_LABELS[donor.gender]}</Fact>
                        <Fact label="Weight">{donor.weightKg} kg</Fact>
                        <Fact label="City">{donor.city}</Fact>
                        <Fact label="Availability">
                            {donor.available
                                ? "Available"
                                : donor.pausedUntil
                                  ? `Paused until ${format.day(donor.pausedUntil)}`
                                  : "Not available"}
                        </Fact>
                    </dl>
                    <p className="mt-6 text-sm text-muted-foreground">
                        Phone numbers aren&apos;t shown here. Contact goes through Haema after a request is confirmed.
                    </p>
                </Section>

                <Section title="Can they give?" action={<EligibilityBadge eligibility={eligibility} />}>
                    {eligibility.canDonate ? (
                        <p className="flex items-start gap-2.5 text-[15px] leading-7">
                            <CircleCheck className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                            Their age, weight, last donation and health check all allow giving today.
                        </p>
                    ) : (
                        <ul className="space-y-3">
                            {eligibility.reasons.map((reason) => (
                                <li key={reason} className="flex items-start gap-2.5 text-[15px] leading-7">
                                    {eligibility.nextEligibleOn ? (
                                        <Clock className="mt-1 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                                    ) : (
                                        <CircleAlert className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
                                    )}
                                    {reason}
                                </li>
                            ))}
                        </ul>
                    )}
                    <div className="mt-6 border-t pt-5">
                        <p className="text-sm font-medium">Health check</p>
                        {donor.healthCheck ? (
                            <>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Answered {format.day(donor.healthCheck.answeredOn)}. {OUTCOME_COPY[donor.healthCheck.outcome]}
                                </p>
                                {donor.healthCheck.notes.length > 0 && (
                                    <p className="mt-3 text-sm font-medium">What the donor was told</p>
                                )}
                                {donor.healthCheck.notes.length > 0 && (
                                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                                        {donor.healthCheck.notes.map((n) => (
                                            <li key={n}>{n}</li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        ) : (
                            <p className="mt-1 text-sm text-muted-foreground">Not taken yet. Ask the screening questions at the bank.</p>
                        )}
                    </div>
                </Section>
            </div>

            <Section title="Donations" description="The last 20, newest first." className="mt-6">
                {donor.donations.length === 0 ? (
                    <p className="text-[15px] text-muted-foreground">No donations recorded in Haema yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-[15px]">
                            <thead className="text-sm text-muted-foreground">
                                <tr className="border-b">
                                    <th scope="col" className="py-2 pr-4 font-medium">Date</th>
                                    <th scope="col" className="py-2 pr-4 font-medium">Blood bank</th>
                                    <th scope="col" className="py-2 font-medium">Volume</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {donor.donations.map((d) => (
                                    <tr key={d.id}>
                                        <td className="py-3 pr-4 whitespace-nowrap">{format.day(d.donatedOn)}</td>
                                        <td className="py-3 pr-4">{d.bankName}</td>
                                        <td className="py-3">{d.volumeMl} ml</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Section>
        </PageLayout>
    );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-1 text-[15px] font-medium">{children}</dd>
        </div>
    );
}
