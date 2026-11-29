"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { COMPONENT_LABELS, REQUEST_STATUSES, URGENCY_LABELS, type RequestStatus, type Urgency } from "@haema/shared";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OptionSelect } from "@/components/bank-select";
import { LoadError, Loading } from "@/components/query-state";
import { Pager } from "@/components/pager";
import { formatIstDateTime } from "@/lib/format";
import { REQUEST_STATUS_LABELS, requestStatusOptions, urgencyOptions } from "@/lib/labels";
import { useRequests } from "@/lib/queries/admin";

const asStatus = (v: string | null): RequestStatus | null =>
  v && (REQUEST_STATUSES as readonly string[]).includes(v) ? (v as RequestStatus) : null;

// TODO(ui): list design pending.
export function RequestsList() {
  const [status, setStatus] = useState<RequestStatus | null>(asStatus(useSearchParams().get("status")));
  const [urgency, setUrgency] = useState<Urgency | null>(null);
  const [page, setPage] = useState(1);
  const q = useRequests({ status, urgency, page });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <OptionSelect id="r-status" label="Status" value={status} options={requestStatusOptions} onChange={(v) => { setStatus(v); setPage(1); }} anyLabel="Any status" />
        <OptionSelect id="r-urgency" label="Urgency" value={urgency} options={urgencyOptions} onChange={(v) => { setUrgency(v); setPage(1); }} anyLabel="Any urgency" />
      </div>
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <LoadError error={q.error} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Need</TableHead>
                <TableHead>Urgency</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Reserved</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Raised</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.data.data.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <Link href={`/requests/${r.id}`} className="underline">
                      {r.unitsNeeded} × {r.bloodGroup} {COMPONENT_LABELS[r.component]}
                    </Link>
                  </TableCell>
                  <TableCell className={r.urgency === "normal" ? "" : "font-semibold"}>{URGENCY_LABELS[r.urgency]}</TableCell>
                  <TableCell>
                    {r.hospitalName}, {r.city}
                  </TableCell>
                  <TableCell>{REQUEST_STATUS_LABELS[r.status]}</TableCell>
                  <TableCell>
                    {r.reservedUnits.filter((u) => u.status === "reserved").length}/{r.unitsNeeded}
                  </TableCell>
                  <TableCell>{r.document ? "Yes" : "Missing"}</TableCell>
                  <TableCell>{formatIstDateTime(r.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {q.data.data.length === 0 && <p className="text-sm">No requests match.</p>}
          <Pager meta={q.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
