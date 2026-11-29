import type { Metadata } from "next";
import { NotificationsList } from "./notifications-list";

export const metadata: Metadata = { title: "Notifications · Haema" };

// TODO(ui): page layout pending.
export default function NotificationsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <NotificationsList />
    </main>
  );
}
