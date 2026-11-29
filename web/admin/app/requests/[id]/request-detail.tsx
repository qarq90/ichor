"use client";

import { use, useState } from "react";
import Link from "next/link";
import { COMPONENT_LABELS, URGENCY_LABELS, type AdminRequestDetailDTO } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { LoadError, Loading, MutationError } from "@/components/query-state";
import { formatIstDateTime } from "@/lib/format";
import { REQUEST_STATUS_LABELS, UNIT_STATUS_LABELS } from "@/lib/labels";
import {
  useFulfilRequest,
  useOpenDocument,
  useReleaseUnits,
  useRequest,
  useReserveUnits,
  useReviewRequest,
} from "@/lib/queries/admin";

function ReviewCard({ r }: { r: AdminRequestDetailDTO }) {
  const review = useReviewRequest(r.id);
  const [reason, setReason] = useState("");
  if (r.status !== "pending" && r.status !== "approved") return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {r.status === "pending" && (
          <Button
            disabled={!r.document || review.isPending}
            onClick={() => review.mutate({ decision: "approve", reason: null })}
          >
            {r.document ? "Approve (requisition checked)" : "Approve: requisition missing"}
          </Button>
        )}
        <Field>
          <FieldLabel htmlFor="reject-reason">Reason for rejecting (sent to the requester)</FieldLabel>
          <Textarea id="reject-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        </Field>
        <Button
          variant="destructive"
          disabled={reason.trim().length < 3 || review.isPending}
          onClick={() => {
            if (window.confirm("Reject this request? Any reserved units are released.")) review.mutate({ decision: "reject", reason });
          }}
        >
          Reject
        </Button>
        <MutationError error={review.error} />
      </CardContent>
    </Card>
  );
}

function UnitsCard({ r }: { r: AdminRequestDetailDTO }) {
  const reserve = useReserveUnits(r.id);
  const release = useReleaseUnits(r.id);
  const fulfil = useFulfilRequest(r.id);
  const [qty, setQty] = useState<Record<string, string>>({});
  const reserved = r.reservedUnits.filter((u) => u.status === "reserved");
  const remaining = r.unitsNeeded - reserved.length;
  const canReserve = r.status === "approved" && remaining > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Units · {reserved.length}/{r.unitsNeeded} reserved
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {r.reservedUnits.length > 0 && (
          <ul className="text-sm">
            {r.reservedUnits.map((u) => (
              <li key={u.id}>
                {u.bloodGroup} {COMPONENT_LABELS[u.component]} · {u.bankName} · expires {formatIstDateTime(u.expiresAt)} ·{" "}
                {UNIT_STATUS_LABELS[u.status]}
              </li>
            ))}
          </ul>
        )}

        {canReserve && (
          <div className="flex flex-col gap-2">
            <p className="text-sm">
              Compatible {COMPONENT_LABELS[r.component].toLowerCase()} in stock (own group used first, then FEFO):
            </p>
            <ul className="flex flex-col gap-2">
              {r.matchingStock.map((b) => (
                <li key={b.bankId} className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="min-w-72">
                    {b.bankName}: {b.available} available
                  </span>
                  {b.available > 0 && (
                    <>
                      <Input
                        aria-label={`Units to reserve at ${b.bankName}`}
                        className="w-20"
                        type="number"
                        min={1}
                        max={Math.min(remaining, b.available)}
                        value={qty[b.bankId] ?? String(Math.min(remaining, b.available))}
                        onChange={(e) => setQty((q) => ({ ...q, [b.bankId]: e.target.value }))}
                      />
                      <Button
                        size="sm"
                        disabled={reserve.isPending}
                        onClick={() =>
                          reserve.mutate({
                            bankId: b.bankId,
                            quantity: Number(qty[b.bankId] ?? Math.min(remaining, b.available)),
                          })
                        }
                      >
                        Reserve
                      </Button>
                    </>
                  )}
                </li>
              ))}
            </ul>
            <MutationError error={reserve.error} />
          </div>
        )}

        {r.status === "approved" && (
          <div className="flex flex-wrap gap-2">
            <Button
              disabled={reserved.length < r.unitsNeeded || fulfil.isPending}
              onClick={() => {
                if (window.confirm(`Issue ${reserved.length} unit(s) and mark this request fulfilled?`)) fulfil.mutate();
              }}
            >
              Issue units and mark fulfilled
            </Button>
            {reserved.length > 0 && (
              <Button variant="outline" disabled={release.isPending} onClick={() => release.mutate()}>
                Release reserved units
              </Button>
            )}
          </div>
        )}
        <MutationError error={fulfil.error ?? release.error} />
      </CardContent>
    </Card>
  );
}

// TODO(ui): detail layout pending.
export function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const q = useRequest(id);
  const openDoc = useOpenDocument();

  if (q.isPending) return <Loading />;
  if (q.isError) return <LoadError error={q.error} />;
  const r = q.data;

  return (
    <div className="flex flex-col gap-4">
      <Link href="/requests" className="text-sm underline">
        ← All requests
      </Link>
      <div>
        <h1 className="text-xl font-semibold">
          {r.unitsNeeded} × {r.bloodGroup} {COMPONENT_LABELS[r.component]}
        </h1>
        <p className="text-sm">
          {REQUEST_STATUS_LABELS[r.status]} · {URGENCY_LABELS[r.urgency]} · raised {formatIstDateTime(r.createdAt)}
          {r.rejectionReason && ` · rejected: ${r.rejectionReason}`}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt>Patient</dt>
            <dd>{r.patientName}</dd>
            <dt>Hospital</dt>
            <dd>
              {r.hospitalName}, {r.city}
            </dd>
            <dt>Contact phone</dt>
            <dd>{r.contactPhone}</dd>
            <dt>Requester</dt>
            <dd>
              {r.requester.firstName ?? "—"} {r.requester.email && `· ${r.requester.email}`}
            </dd>
            <dt>Needed by</dt>
            <dd>{r.neededBy ?? "Not specified"}</dd>
            {r.notes && (
              <>
                <dt>Notes</dt>
                <dd>{r.notes}</dd>
              </>
            )}
            <dt>Requisition</dt>
            <dd>
              {r.document ? (
                <Button size="sm" variant="outline" disabled={openDoc.isPending} onClick={() => openDoc.mutate(r.id)}>
                  {openDoc.isPending ? "Opening…" : "View document"}
                </Button>
              ) : (
                "Not uploaded yet"
              )}
            </dd>
          </dl>
          <MutationError error={openDoc.error} />
        </CardContent>
      </Card>

      <ReviewCard r={r} />
      <UnitsCard r={r} />

      <Card>
        <CardHeader>
          <CardTitle>Donors who offered ({r.responses.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {r.responses.length === 0 ? (
            <p className="text-sm">No offers yet.</p>
          ) : (
            <ul className="text-sm">
              {r.responses.map((d) => (
                <li key={d.id}>
                  {d.donorFirstName ?? "Donor"} ({d.donorBloodGroup}){d.distanceKm !== null && ` · ~${d.distanceKm} km`}
                  {d.donorEmail && ` · ${d.donorEmail}`} · offered {formatIstDateTime(d.createdAt)}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
