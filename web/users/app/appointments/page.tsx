import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MyAppointmentsList } from "./my-appointments-list";

export const metadata: Metadata = { title: "My appointments · Haema" };

// TODO(ui): page layout pending.
export default function MyAppointmentsPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">My appointments</h1>
        <Button nativeButton={false} render={<Link href="/appointments/new" />}>
          Book a donation
        </Button>
      </div>
      <MyAppointmentsList />
    </main>
  );
}
