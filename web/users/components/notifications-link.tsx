"use client";

import Link from "next/link";
import { useUnreadCount } from "@/lib/queries/notifications";

// TODO(ui): bell icon / badge design pending; plain text count for now.
export function NotificationsLink() {
  const unread = useUnreadCount().data?.unread ?? 0;
  return (
    <Link href="/notifications" aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}>
      Notifications{unread > 0 && <span className="font-semibold"> ({unread > 99 ? "99+" : unread})</span>}
    </Link>
  );
}
