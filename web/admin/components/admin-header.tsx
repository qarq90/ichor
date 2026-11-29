import { Suspense } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

const LINKS = [
  ["/", "Dashboard"],
  ["/inventory", "Inventory"],
  ["/requests", "Requests"],
  ["/appointments", "Appointments"],
  ["/donations/new", "Record donation"],
  ["/donors", "Donors"],
] as const;

// TODO(ui): admin navigation design pending; plain links for now.
export function AdminHeader() {
  return (
    <header className="flex flex-wrap items-center gap-4 border-b px-4 py-3">
      <Link href="/" className="font-semibold">
        Haema Admin
      </Link>
      <nav className="flex flex-1 flex-wrap items-center gap-4 text-sm">
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
      <Suspense>
        <UserButton />
      </Suspense>
    </header>
  );
}
