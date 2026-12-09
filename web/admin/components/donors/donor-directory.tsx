"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeCheck, Search } from "lucide-react";
import { BLOOD_GROUPS, type BloodGroup } from "@haema/shared";
import { Pager } from "@/components/admin/pager";
import { EmptyState } from "@/components/empty-state/empty-state";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useFormatDate } from "@/hooks/use-format-date";
import { useDonors } from "@/lib/queries/admin";
import { cn } from "@/lib/utils";
import { EligibilityBadge } from "./eligibility-badge";

/** The donor directory (CLAUDE.md §9 admin 6): search, filter by group and city, see eligibility. */
export function DonorDirectory() {
    const [q, setQ] = useState("");
    const [city, setCity] = useState("");
    const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
    const [page, setPage] = useState(1);
    const filters = { q: useDebouncedValue(q, 300), city: useDebouncedValue(city, 300), bloodGroup, page };
    const donors = useDonors(filters);
    const format = useFormatDate();

    return (
        <div className="mt-8 space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative flex-1">
                    <span className="sr-only">Search by name</span>
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                    <Input
                        type="search"
                        placeholder="Search by name"
                        value={q}
                        onChange={(e) => {
                            setQ(e.target.value);
                            setPage(1);
                        }}
                        className="pl-9"
                    />
                </label>
                <label className="sm:w-56">
                    <span className="sr-only">City</span>
                    <Input
                        placeholder="City"
                        value={city}
                        onChange={(e) => {
                            setCity(e.target.value);
                            setPage(1);
                        }}
                    />
                </label>
            </div>
            <div role="group" aria-label="Blood group" className="flex flex-wrap gap-2">
                {(["", ...BLOOD_GROUPS] as const).map((g) => {
                    const on = bloodGroup === g;
                    return (
                        <button
                            key={g || "all"}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                                setBloodGroup(g);
                                setPage(1);
                            }}
                            className={cn(
                                "h-9 min-w-12 cursor-pointer rounded-full border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60",
                                on ? "border-primary bg-primary/10 text-primary" : "text-foreground/70 hover:bg-accent",
                            )}
                        >
                            {g || "All groups"}
                        </button>
                    );
                })}
            </div>

            {donors.isPending && (
                <div className="space-y-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-14 rounded-xl" />
                    ))}
                </div>
            )}
            {donors.isError && (
                <QueryProblem
                    error={donors.error}
                    onRetry={() => void donors.refetch()}
                    notConnected="Donors will be listed here once the Haema API is connected."
                />
            )}
            {donors.isSuccess &&
                (donors.data.items.length === 0 ? (
                    <EmptyState illustration="yoga" size="sm" title="No donors match" description="Try another name, city or blood group." />
                ) : (
                    <div>
                        <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
                            {donors.data.total} {donors.data.total === 1 ? "donor" : "donors"}
                        </p>
                        <div className="overflow-x-auto rounded-2xl border bg-card">
                            <table className="w-full text-left text-[15px]">
                                <thead className="text-sm text-muted-foreground">
                                    <tr className="border-b">
                                        <th scope="col" className="px-5 py-3 font-medium">Donor</th>
                                        <th scope="col" className="px-3 py-3 font-medium">Group</th>
                                        <th scope="col" className="px-3 py-3 font-medium">City</th>
                                        <th scope="col" className="px-3 py-3 font-medium">Last gave</th>
                                        <th scope="col" className="px-5 py-3 font-medium">Eligibility</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {donors.data.items.map((d) => (
                                        <tr key={d.id} className="hover:bg-accent/50">
                                            <td className="px-5 py-3">
                                                <Link href={`/donors/${d.id}`} className="rounded font-medium outline-none hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary/60">
                                                    {d.name}
                                                </Link>
                                                <p className="text-sm text-muted-foreground">
                                                    {d.age} yrs{d.available ? "" : " · paused"}
                                                </p>
                                            </td>
                                            <td className="px-3 py-3">
                                                <span className="inline-flex items-center gap-1 font-semibold">
                                                    {d.bloodGroup ?? "—"}
                                                    {d.bloodGroupConfirmed && (
                                                        <BadgeCheck className="size-4 text-primary" aria-label="Confirmed by a blood bank" />
                                                    )}
                                                </span>
                                            </td>
                                            <td className="px-3 py-3">{d.city}</td>
                                            <td className="px-3 py-3 whitespace-nowrap">{d.lastDonationDate ? format.day(d.lastDonationDate) : "Never"}</td>
                                            <td className="px-5 py-3"><EligibilityBadge eligibility={d.eligibility} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pager page={donors.data.page} totalPages={donors.data.totalPages} onPage={setPage} busy={donors.isFetching} />
                    </div>
                ))}
        </div>
    );
}
