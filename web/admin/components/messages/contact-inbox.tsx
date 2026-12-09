"use client";

import { useState } from "react";
import { Mail, UserRound } from "lucide-react";
import { toast } from "sonner";
import { CONTACT_MESSAGE_STATUSES, type ContactMessageStatus } from "@haema/shared";
import { Pager } from "@/components/admin/pager";
import { EmptyState } from "@/components/empty-state/empty-state";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Segmented } from "@/components/settings/segmented";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CONTACT_STATUS_LABELS, CONTACT_TOPIC_LABELS } from "@/data/staff";
import { useFormatDate } from "@/hooks/use-format-date";
import { useContactMessages, useSetMessageStatus } from "@/lib/queries/admin";
import { cn } from "@/lib/utils";
import type { ContactInbox as Inbox, ContactMessage } from "@/types/admin";

type Filter = ContactMessageStatus | "all";

/** The contact inbox: a list on the left, the open message on the right (stacked on small screens). */
export function ContactInbox() {
    const [filter, setFilter] = useState<Filter>("new");
    const [page, setPage] = useState(1);
    const [openId, setOpenId] = useState<string | null>(null);
    const inbox = useContactMessages(filter, page);

    const counts = inbox.data?.counts;
    const options = [
        ...CONTACT_MESSAGE_STATUSES.map((s) => ({
            value: s as Filter,
            label: counts ? `${CONTACT_STATUS_LABELS[s]} (${counts[s]})` : CONTACT_STATUS_LABELS[s],
        })),
        { value: "all" as Filter, label: "All" },
    ];
    const open = inbox.data?.items.find((m) => m.id === openId) ?? inbox.data?.items[0] ?? null;

    return (
        <div className="mt-8 space-y-6">
            <Segmented
                label="Show messages"
                value={filter}
                onChange={(next) => {
                    setFilter(next);
                    setPage(1);
                    setOpenId(null);
                }}
                options={options}
            />
            {inbox.isPending && <InboxSkeleton />}
            {inbox.isError && (
                <QueryProblem
                    error={inbox.error}
                    onRetry={() => void inbox.refetch()}
                    notConnected="Messages from the Contact page will appear here once the Haema API is connected."
                />
            )}
            {inbox.isSuccess &&
                (inbox.data.items.length === 0 ? (
                    <EmptyState illustration="meditation"
                        size="sm"
                        title={filter === "all" ? "No messages yet" : `No ${CONTACT_STATUS_LABELS[filter as ContactMessageStatus].toLowerCase()} messages`}
                        description="Messages sent from the Contact page land here."
                    />
                ) : (
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
                        <MessageList inbox={inbox.data} openId={open?.id ?? null} onOpen={setOpenId} onPage={setPage} busy={inbox.isFetching} />
                        {open && <MessageView key={open.id} message={open} />}
                    </div>
                ))}
        </div>
    );
}

function MessageList({
    inbox,
    openId,
    onOpen,
    onPage,
    busy,
}: {
    inbox: Inbox;
    openId: string | null;
    onOpen: (id: string) => void;
    onPage: (page: number) => void;
    busy: boolean;
}) {
    const format = useFormatDate();
    return (
        <div className="min-w-0">
            <ul className="space-y-1">
                {inbox.items.map((m) => {
                    const active = m.id === openId;
                    return (
                        <li key={m.id}>
                            <button
                                type="button"
                                onClick={() => onOpen(m.id)}
                                aria-current={active ? "true" : undefined}
                                className={cn(
                                    "w-full cursor-pointer rounded-xl px-4 py-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60",
                                    active ? "bg-primary/10" : "hover:bg-accent",
                                )}
                            >
                                <span className="flex items-center justify-between gap-3">
                                    <span className={cn("truncate text-[15px] font-medium", active && "text-primary")}>{m.subject}</span>
                                    {m.status === "new" && <span aria-label="New" className="size-2 shrink-0 rounded-full bg-primary" />}
                                </span>
                                <span className="mt-0.5 flex justify-between gap-3 text-sm text-muted-foreground">
                                    <span className="truncate">{m.name}</span>
                                    <span className="shrink-0">{format.dateOf(m.receivedAt)}</span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
            <Pager page={inbox.page} totalPages={inbox.totalPages} onPage={onPage} busy={busy} />
        </div>
    );
}

const NEXT_ACTION: Record<ContactMessageStatus, { status: ContactMessageStatus; label: string }> = {
    new: { status: "in_progress", label: "Start working on it" },
    in_progress: { status: "closed", label: "Mark closed" },
    closed: { status: "in_progress", label: "Reopen" },
};

function MessageView({ message }: { message: ContactMessage }) {
    const format = useFormatDate();
    const setStatus = useSetMessageStatus();
    const next = NEXT_ACTION[message.status];
    const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject} [${message.reference}]`)}`;

    function move(status: ContactMessageStatus) {
        setStatus.mutate(
            { id: message.id, status },
            {
                onSuccess: () => toast.success(`Marked ${CONTACT_STATUS_LABELS[status].toLowerCase()}`),
                onError: () => toast.error("We couldn't change the status. Try again."),
            },
        );
    }

    return (
        <article className="min-w-0 rounded-2xl border bg-card px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-center gap-2">
                <Badge variant={message.status === "new" ? "default" : "secondary"}>{CONTACT_STATUS_LABELS[message.status]}</Badge>
                <Badge variant="outline">{CONTACT_TOPIC_LABELS[message.topic]}</Badge>
                <span className="font-mono text-sm text-muted-foreground">{message.reference}</span>
            </div>
            <h2 className="mt-4 text-xl font-semibold tracking-tight break-words">{message.subject}</h2>
            <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                    <dt className="sr-only">From</dt>
                    <UserRound className="size-4" aria-hidden="true" />
                    <dd>
                        {message.name}
                        {message.fromAccount ? " · signed in" : ""}
                    </dd>
                </div>
                <div className="flex items-center gap-1.5">
                    <dt className="sr-only">Email</dt>
                    <Mail className="size-4" aria-hidden="true" />
                    <dd className="break-all">{message.email}</dd>
                </div>
                <div>
                    <dt className="sr-only">Received</dt>
                    <dd>{format.moment(message.receivedAt)}</dd>
                </div>
            </dl>
            <p className="mt-6 text-[15px] leading-7 whitespace-pre-wrap break-words">{message.message}</p>
            <div className="mt-8 flex flex-wrap gap-3 border-t pt-5">
                <Button asChild>
                    <a href={replyHref}>Reply by email</a>
                </Button>
                <Button variant="outline" disabled={setStatus.isPending} onClick={() => move(next.status)}>
                    {next.label}
                </Button>
                {message.status === "new" && (
                    <Button variant="ghost" disabled={setStatus.isPending} onClick={() => move("closed")}>
                        Close without reply
                    </Button>
                )}
            </div>
        </article>
    );
}

function InboxSkeleton() {
    return (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
            <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
            </div>
            <Skeleton className="h-72 rounded-2xl" />
        </div>
    );
}
