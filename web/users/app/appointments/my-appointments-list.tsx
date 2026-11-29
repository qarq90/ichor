"use client";

import { useState } from "react";
import Link from "next/link";
import type { AppointmentDTO, AppointmentStatus } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Pager } from "@/components/pager";
import { ApiError } from "@/lib/api";
import { formatIstDateTime } from "@/lib/format";
import { useCancelAppointment, useMyAppointments } from "@/lib/queries/appointments";

const STATUS_TEXT: Record<AppointmentStatus, string> = {
  scheduled: "Booked",
  completed: "Donated",
  cancelled: "Cancelled",
  no_show: "Missed",
};

function AppointmentCard({ a }: { a: AppointmentDTO }) {
  const cancel = useCancelAppointment();
  const upcoming = a.cancellable;

  // TODO(ui): card design pending.
  return (
    <Card>
      <CardHeader>
        <CardTitle>{formatIstDateTime(a.startsAt)}</CardTitle>
        <CardDescription>
          <Link href={`/blood-banks/${a.bankId}`}>{a.bankName}</Link> · {a.bankAddress}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3 text-sm">
        <span>{upcoming ? "Upcoming" : STATUS_TEXT[a.status]}</span>
        {upcoming && (
          <Button
            variant="outline"
            size="sm"
            disabled={cancel.isPending}
            onClick={() => {
              if (window.confirm("Cancel this appointment?")) cancel.mutate(a.id);
            }}
          >
            {cancel.isPending ? "Cancelling…" : "Cancel"}
          </Button>
        )}
        {cancel.isError && (
          <span className="text-destructive">
            {cancel.error instanceof ApiError ? cancel.error.message : "Couldn't cancel."}
          </span>
        )}
      </CardContent>
    </Card>
  );
}

export function MyAppointmentsList() {
  const [page, setPage] = useState(1);
  const query = useMyAppointments(page);

  if (query.isPending) return <p className="text-sm">Loading…</p>;
  if (query.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load your appointments. ({query.error.message})</AlertDescription>
      </Alert>
    );
  }
  if (query.data.data.length === 0) return <p>You haven&apos;t booked a donation yet.</p>;

  return (
    <div className="flex flex-col gap-3">
      {query.data.data.map((a) => (
        <AppointmentCard key={a.id} a={a} />
      ))}
      <Pager meta={query.data.meta} onPage={setPage} />
    </div>
  );
}
