"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNow, parseISO } from "date-fns";
import type { NotificationDTO } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Pager } from "@/components/pager";
import { useMarkAllRead, useMarkRead, useNotifications, useUnreadCount } from "@/lib/queries/notifications";

function NotificationItem({ n }: { n: NotificationDTO }) {
  const router = useRouter();
  const markRead = useMarkRead();

  const open = () => {
    if (!n.read) markRead.mutate(n.id);
    if (n.link) router.push(n.link);
  };

  // TODO(ui): item design pending; unread shown in bold for now.
  return (
    <li>
      <button type="button" onClick={open} className="w-full border-b py-3 text-left">
        <div className={n.read ? "" : "font-semibold"}>
          {!n.read && <span className="sr-only">Unread: </span>}
          {n.title}
        </div>
        <div className="text-sm">{n.body}</div>
        <div className="text-xs">{formatDistanceToNow(parseISO(n.createdAt), { addSuffix: true })}</div>
      </button>
    </li>
  );
}

export function NotificationsList() {
  const [page, setPage] = useState(1);
  const list = useNotifications(page);
  const unread = useUnreadCount().data?.unread ?? 0;
  const markAll = useMarkAllRead();

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Notifications</h1>
        <Button variant="outline" size="sm" disabled={unread === 0 || markAll.isPending} onClick={() => markAll.mutate()}>
          Mark all as read
        </Button>
      </div>

      {list.isPending ? (
        <p className="text-sm">Loading…</p>
      ) : list.isError ? (
        <Alert variant="destructive">
          <AlertDescription>Couldn&apos;t load notifications. ({list.error.message})</AlertDescription>
        </Alert>
      ) : list.data.data.length === 0 ? (
        <p>No notifications yet. You&apos;ll hear here about requests you can help with and your bookings.</p>
      ) : (
        <>
          <ul>
            {list.data.data.map((n) => (
              <NotificationItem key={n.id} n={n} />
            ))}
          </ul>
          <Pager meta={list.data.meta} onPage={setPage} />
        </>
      )}
    </>
  );
}
