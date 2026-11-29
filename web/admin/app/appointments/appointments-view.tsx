"use client";

import { useState } from "react";
import Link from "next/link";
import type { AppointmentStatus } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BankSelect, OptionSelect } from "@/components/bank-select";
import { LoadError, Loading, MutationError } from "@/components/query-state";
import { Pager } from "@/components/pager";
import { formatIstDateTime } from "@/lib/format";
import { APPOINTMENT_STATUS_LABELS, appointmentStatusOptions } from "@/lib/labels";
import { useAppointments, useSetAppointmentStatus } from "@/lib/queries/admin";

// TODO(ui): list design pending.
export function AppointmentsView() {
  // Empty date = today in IST, decided by the server (no clock reads during prerender).
  const [date, setDate] = useState("");
  const [bankId, setBankId] = useState<string | null>(null);
  const [status, setStatus] = useState<AppointmentStatus | null>(null);
  const [page, setPage] = useState(1);
  const q = useAppointments({ date, bankId, status, page });
  const setApptStatus = useSetAppointmentStatus();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-44">
          <FieldLabel htmlFor="a-date">Day (empty = today)</FieldLabel>
          <Input id="a-date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1); }} />
        </Field>
        <BankSelect id="a-bank" value={bankId} onChange={(v) => { setBankId(v); setPage(1); }} allowAll />
        <OptionSelect id="a-status" label="Status" value={status} options={appointmentStatusOptions} onChange={(v) => { setStatus(v); setPage(1); }} anyLabel="Any status" />
      </div>
      <MutationError error={setApptStatus.error} />

      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <LoadError error={q.error} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Time</TableHead>
                <TableHead>Donor</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.data.data.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>{formatIstDateTime(a.startsAt)}</TableCell>
                  <TableCell>
                    {a.donor.firstName ?? "—"} {a.donor.email && <span className="text-xs">· {a.donor.email}</span>}
                  </TableCell>
                  <TableCell>{a.donor.bloodGroup ?? "?"}</TableCell>
                  <TableCell>{a.bankName}</TableCell>
                  <TableCell>{APPOINTMENT_STATUS_LABELS[a.status]}</TableCell>
                  <TableCell className="flex flex-wrap gap-2">
                    {a.status === "scheduled" && (
                      <>
                        <Button
                          size="sm"
                          nativeButton={false}
                          render={<Link href={`/donations/new?donorId=${a.donor.id}&bankId=${a.bankId}&appointmentId=${a.id}`} />}
                        >
                          Record donation
                        </Button>
                        <Button size="sm" variant="outline" disabled={setApptStatus.isPending} onClick={() => setApptStatus.mutate({ id: a.id, status: "no_show" })}>
                          No-show
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={setApptStatus.isPending}
                          onClick={() => {
                            if (window.confirm("Cancel this appointment? The donor is notified.")) setApptStatus.mutate({ id: a.id, status: "cancelled" });
                          }}
                        >
                          Cancel
                        </Button>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {q.data.data.length === 0 && <p className="text-sm">No appointments on this day.</p>}
          <Pager meta={q.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
