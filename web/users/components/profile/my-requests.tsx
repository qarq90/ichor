"use client";

import { REQUEST_STATUS_LABELS } from "@haema/shared";
import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Section } from "@/components/settings/section";
import { Badge } from "@/components/ui/badge";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { useMyRequests } from "@/lib/queries/profile";
import { ListSkeleton } from "./donation-history";

/** Requests the user raised, newest first; each opens its request page (spec §2.5). */
export function MyRequests({ empty }: { empty: ReactNode }) {
    const requests = useMyRequests();
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;

    return (
        <Section
            title="My requests"
            description="Blood requests you've raised for a patient."
            action={
                <Link href="/requests/new" className="text-sm text-primary underline-offset-2 hover:underline">
                    Request blood
                </Link>
            }
        >
            {requests.isPending && <ListSkeleton />}
            {requests.isError && (
                <QueryProblem
                    error={requests.error}
                    onRetry={() => void requests.refetch()}
                    notConnected="Requests you raise will be listed here once the Haema API is connected."
                />
            )}
            {requests.isSuccess &&
                (requests.data.length === 0 ? (
                    empty
                ) : (
                    <ul className="divide-y">
                        {requests.data.map((r) => (
                            <li key={r.id}>
                                <Link
                                    href={`/requests/${r.id}`}
                                    className="-mx-2 flex items-center gap-4 rounded-xl px-2 py-3 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/60"
                                >
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary">
                                        {r.bloodGroup}
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                                            For {r.patientInitials} · {r.units} {r.units === 1 ? "unit" : "units"}
                                            {r.urgency !== "normal" && (
                                                <Badge variant={r.urgency === "critical" ? "destructive" : "secondary"}>
                                                    {r.urgency === "critical" ? "Critical" : "Urgent"}
                                                </Badge>
                                            )}
                                        </p>
                                        <p className="mt-0.5 text-sm text-muted-foreground">
                                            {REQUEST_STATUS_LABELS[r.status]} · Updated {formatDate(new Date(r.updatedAt), display.dateFormat)}
                                        </p>
                                    </div>
                                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                ))}
        </Section>
    );
}
