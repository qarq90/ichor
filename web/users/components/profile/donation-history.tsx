"use client";

import { useState, type ReactNode } from "react";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Section } from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { useMyDonations } from "@/lib/queries/profile";

/** Donations recorded by blood banks, newest first, 20 a page (spec §2.4). Read-only. */
export function DonationHistory({ empty }: { empty: ReactNode }) {
    const [page, setPage] = useState(1);
    const donations = useMyDonations(page);
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;

    return (
        <Section title="Donation history" description="Recorded by the blood banks you donate with.">
            {donations.isPending && <ListSkeleton />}
            {donations.isError && (
                <QueryProblem
                    error={donations.error}
                    onRetry={() => void donations.refetch()}
                    notConnected="Your donations will be listed here once the Haema API is connected."
                />
            )}
            {donations.isSuccess &&
                (donations.data.items.length === 0 ? (
                    empty
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-[15px]">
                                <thead className="text-sm text-muted-foreground">
                                    <tr className="border-b">
                                        <th scope="col" className="py-2 pr-4 font-medium">Date</th>
                                        <th scope="col" className="py-2 pr-4 font-medium">Blood bank</th>
                                        <th scope="col" className="py-2 pr-4 font-medium">Component</th>
                                        <th scope="col" className="py-2 text-right font-medium">Units</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {donations.data.items.map((d) => (
                                        <tr key={d.id}>
                                            <td className="py-3 pr-4 whitespace-nowrap">
                                                {formatDate(new Date(`${d.donatedOn}T00:00:00`), display.dateFormat)}
                                            </td>
                                            <td className="py-3 pr-4">{d.bankName}</td>
                                            <td className="py-3 pr-4">{d.component}</td>
                                            <td className="py-3 text-right tabular-nums">{d.unitsCreated}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {donations.data.totalPages > 1 && (
                            <div className="mt-4 flex items-center justify-end gap-3 text-sm">
                                <span className="text-muted-foreground">
                                    Page {donations.data.page} of {donations.data.totalPages}
                                </span>
                                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                                    Newer
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page >= donations.data.totalPages}
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    Older
                                </Button>
                            </div>
                        )}
                    </>
                ))}
        </Section>
    );
}

export function ListSkeleton() {
    return (
        <div className="space-y-3" aria-busy="true">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
        </div>
    );
}
