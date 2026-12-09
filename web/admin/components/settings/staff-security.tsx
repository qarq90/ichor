"use client";

import { useEffect, useState } from "react";
import { useSession, useUser } from "@clerk/nextjs";
import { Monitor } from "lucide-react";
import { toast } from "sonner";
import { Pager } from "@/components/admin/pager";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AUDIT_ACTION_LABELS } from "@/data/staff";
import { useFormatDate } from "@/hooks/use-format-date";
import { useMyAudit } from "@/lib/queries/admin";
import { Section } from "./section";

type SessionInfo = { id: string; device: string; lastActiveAt: Date; current: boolean; revoke: () => Promise<unknown> };

/** Staff settings → Security (staff spec §5): sessions and your own activity log. */
export function StaffSecurity() {
    return (
        <div className="space-y-6">
            <Sessions />
            <ActivityLog />
            <Section title="Login history and data download">
                <div className="flex items-center justify-between gap-4">
                    <p className="text-[15px] text-muted-foreground">A full sign-in history and a copy of your data.</p>
                    <Badge variant="outline">Not available yet</Badge>
                </div>
            </Section>
        </div>
    );
}

function Sessions() {
    const { user } = useUser();
    const { session: current } = useSession();
    const [sessions, setSessions] = useState<SessionInfo[] | null>(null);
    const [version, setVersion] = useState(0);
    const format = useFormatDate();

    useEffect(() => {
        if (!user) return;
        let live = true;
        void (async () => {
            const list = await user.getSessions();
            if (!live) return;
            setSessions(
                list
                    .filter((s) => s.status === "active")
                    .map((s) => ({
                        id: s.id,
                        device: [s.latestActivity?.browserName, s.latestActivity?.deviceType].filter(Boolean).join(" on ") || "Unknown device",
                        lastActiveAt: s.lastActiveAt,
                        current: s.id === current?.id,
                        revoke: () => s.revoke(),
                    })),
            );
        })();
        return () => {
            live = false;
        };
    }, [user, current?.id, version]);

    async function signOut(s: SessionInfo) {
        try {
            await s.revoke();
            toast.success("Signed out of that device");
            setVersion((v) => v + 1);
        } catch {
            toast.error("We couldn't sign that device out. Try again.");
        }
    }

    return (
        <Section title="Where you're signed in" description="Sign out of any device you don't recognise.">
            {sessions === null ? (
                <Skeleton className="h-14 rounded-xl" />
            ) : (
                <ul className="divide-y">
                    {sessions.map((s) => (
                        <li key={s.id} className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                            <div className="flex items-center gap-3">
                                <Monitor className="size-5 text-muted-foreground" aria-hidden="true" />
                                <div>
                                    <p className="text-[15px] font-medium">{s.device}</p>
                                    <p className="text-sm text-muted-foreground">
                                        Last active {format.moment(s.lastActiveAt.toISOString())}
                                    </p>
                                </div>
                            </div>
                            {s.current ? (
                                <Badge variant="secondary">This device</Badge>
                            ) : (
                                <Button variant="outline" size="sm" onClick={() => void signOut(s)}>
                                    Sign out
                                </Button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </Section>
    );
}

function ActivityLog() {
    const [page, setPage] = useState(1);
    const audit = useMyAudit(page);
    const format = useFormatDate();
    return (
        <Section title="Your activity" description="Everything you've changed or opened in Haema, newest first. It can't be edited.">
            {audit.isPending && <Skeleton className="h-32 rounded-xl" />}
            {audit.isError && (
                <QueryProblem
                    error={audit.error}
                    onRetry={() => void audit.refetch()}
                    notConnected="Your activity will be listed here once the Haema API is connected."
                />
            )}
            {audit.isSuccess &&
                (audit.data.items.length === 0 ? (
                    <p className="text-[15px] text-muted-foreground">Nothing yet.</p>
                ) : (
                    <>
                        <ul className="divide-y">
                            {audit.data.items.map((e) => (
                                <li key={e.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 first:pt-0">
                                    <span className="text-[15px]">{AUDIT_ACTION_LABELS[e.action] ?? e.action}</span>
                                    <span className="text-sm text-muted-foreground">{format.moment(e.at)}</span>
                                </li>
                            ))}
                        </ul>
                        <Pager page={audit.data.page} totalPages={audit.data.totalPages} onPage={setPage} busy={audit.isFetching} />
                    </>
                ))}
        </Section>
    );
}
