import { Suspense } from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { NotificationsLink } from "./notifications-link";

// TODO(ui): header design pending; plain links for now.
export function SiteHeader() {
  return (
    <header className="flex flex-wrap items-center gap-4 border-b px-4 py-3">
      <Link href="/" className="font-semibold">
        Haema
      </Link>
      <nav className="flex flex-1 flex-wrap items-center gap-4 text-sm">
        <Link href="/blood-banks">Blood banks</Link>
        <Link href="/eligibility">Eligibility</Link>
        <Suspense>
          <Show when="signed-in">
            <Link href="/feed">Requests near me</Link>
            <Link href="/requests">My requests</Link>
            <Link href="/requests/new">Request blood</Link>
            <Link href="/appointments">My appointments</Link>
            <Link href="/history">My donations</Link>
            <Link href="/profile">My profile</Link>
          </Show>
        </Suspense>
      </nav>
      {/* Auth state is request-time data, so it streams in under Suspense. */}
      <Suspense>
        <Show when="signed-out">
          <Link href="/sign-in" className="text-sm">
            Sign in
          </Link>
        </Show>
        <Show when="signed-in">
          <NotificationsLink />
          <UserButton />
        </Show>
      </Suspense>
    </header>
  );
}
