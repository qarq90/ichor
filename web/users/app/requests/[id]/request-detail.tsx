"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import {
  CANCELLABLE_REQUEST_STATUSES,
  OPEN_REQUEST_STATUSES,
  type BloodRequestDTO,
  type PublicBloodRequestDTO,
  type RequestResponseDTO,
} from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { DocumentPicker } from "@/components/document-picker";
import { NeedLabel, StatusLabel, UrgencyLabel } from "@/components/request-labels";
import { ApiError } from "@/lib/api";
import { useRequestRoom } from "@/context/socket-context";
import {
  useCancelRequest,
  useOpenRequestDocument,
  useRequestDetail,
  useRespondToRequest,
  useUploadRequestDocument,
  useWithdrawResponse,
} from "@/lib/queries/requests";

const fmtDate = (iso: string) => format(parseISO(iso), "d MMM yyyy");
const errorText = (err: unknown, fallback: string) => (err instanceof ApiError ? err.message : fallback);

function DocumentSection({ request }: { request: BloodRequestDTO }) {
  const upload = useUploadRequestDocument();
  const open = useOpenRequestDocument();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const isOpen = (OPEN_REQUEST_STATUSES as readonly string[]).includes(request.status);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Requisition / prescription</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {request.document ? (
          <div className="flex items-center gap-3 text-sm">
            <span>
              Uploaded {fmtDate(request.document.uploadedAt)} · {Math.ceil(request.document.sizeBytes / 1024)} KB
            </span>
            <Button variant="outline" size="sm" onClick={() => open.mutate(request.id)} disabled={open.isPending}>
              {open.isPending ? "Opening…" : "View"}
            </Button>
          </div>
        ) : (
          <p className="text-sm">No document yet. The blood bank needs it to approve the request.</p>
        )}
        {open.isError && <p className="text-sm text-destructive">{errorText(open.error, "Couldn't open the document.")}</p>}

        {isOpen && (
          <Field data-invalid={!!fileError}>
            <FieldLabel htmlFor="replace-document">{request.document ? "Replace document" : "Upload document"}</FieldLabel>
            <div className="flex items-center gap-2">
              <DocumentPicker
                id="replace-document"
                disabled={upload.isPending}
                onChange={(f, err) => {
                  setFile(f);
                  setFileError(err);
                }}
              />
              <Button
                size="sm"
                disabled={!file || !!fileError || upload.isPending}
                onClick={() => file && upload.mutate({ id: request.id, file }, { onSuccess: () => setFile(null) })}
              >
                {upload.isPending ? "Uploading…" : "Upload"}
              </Button>
            </div>
            {fileError && <FieldError>{fileError}</FieldError>}
            {upload.isError && <FieldError>{errorText(upload.error, "Upload failed. Try again.")}</FieldError>}
          </Field>
        )}
      </CardContent>
    </Card>
  );
}

function ResponsesSection({ responses }: { responses: RequestResponseDTO[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Donors who offered</CardTitle>
      </CardHeader>
      <CardContent>
        {responses.length === 0 ? (
          <p className="text-sm">No offers yet. Compatible donors nearby have been alerted.</p>
        ) : (
          <ul className="flex flex-col gap-1 text-sm">
            {responses.map((r) => (
              <li key={r.id}>
                {r.donorFirstName ?? "A donor"} ({r.donorBloodGroup})
                {r.distanceKm !== null && ` · about ${r.distanceKm} km away`}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs">The blood bank contacts donors after confirming the request.</p>
      </CardContent>
    </Card>
  );
}

function OwnerView({ request, responses }: { request: BloodRequestDTO; responses: RequestResponseDTO[] }) {
  const cancel = useCancelRequest();
  const uploadFailed = useSearchParams().get("upload") === "failed" && !request.document;
  const canCancel = (CANCELLABLE_REQUEST_STATUSES as readonly string[]).includes(request.status);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">
          <NeedLabel unitsNeeded={request.unitsNeeded} component={request.component} bloodGroup={request.bloodGroup} />
        </h1>
        <div className="flex flex-wrap gap-x-4 text-sm">
          <StatusLabel status={request.status} />
          <UrgencyLabel urgency={request.urgency} />
        </div>
      </div>

      {uploadFailed && (
        <Alert variant="destructive">
          <AlertTitle>Your request was sent, but the document didn&apos;t upload.</AlertTitle>
          <AlertDescription>Try uploading it again below.</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt>Patient</dt>
            <dd>{request.patientName}</dd>
            <dt>Hospital</dt>
            <dd>
              {request.hospitalName}, {request.city}
            </dd>
            <dt>Needed by</dt>
            <dd>{request.neededBy ? fmtDate(request.neededBy) : "Not specified"}</dd>
            <dt>Contact phone</dt>
            <dd>{request.contactPhone}</dd>
            <dt>Raised</dt>
            <dd>{fmtDate(request.createdAt)}</dd>
            {request.notes && (
              <>
                <dt>Notes</dt>
                <dd>{request.notes}</dd>
              </>
            )}
          </dl>
        </CardContent>
      </Card>

      <DocumentSection request={request} />
      <ResponsesSection responses={responses} />

      {canCancel && (
        <div className="flex flex-col gap-2">
          <Button
            variant="destructive"
            disabled={cancel.isPending}
            onClick={() => {
              if (window.confirm("Cancel this request? Donors will no longer see it.")) cancel.mutate(request.id);
            }}
          >
            {cancel.isPending ? "Cancelling…" : "Cancel request"}
          </Button>
          {cancel.isError && <p className="text-sm text-destructive">{errorText(cancel.error, "Couldn't cancel.")}</p>}
        </div>
      )}
    </div>
  );
}

function DonorView({ request }: { request: PublicBloodRequestDTO }) {
  const respond = useRespondToRequest();
  const withdraw = useWithdrawResponse();
  const isOpen = (OPEN_REQUEST_STATUSES as readonly string[]).includes(request.status);
  const offered = request.myResponse === "offered";
  const notEligible =
    respond.error instanceof ApiError && respond.error.code === "NOT_ELIGIBLE"
      ? ((respond.error.details as { reasons?: string[] } | undefined)?.reasons ?? [])
      : null;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">
          <NeedLabel unitsNeeded={request.unitsNeeded} component={request.component} bloodGroup={request.bloodGroup} />
        </h1>
        <div className="flex flex-wrap gap-x-4 text-sm">
          <UrgencyLabel urgency={request.urgency} />
          {!isOpen && <StatusLabel status={request.status} />}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-sm">
        <dt>Hospital</dt>
        <dd>
          {request.hospitalName}, {request.city}
        </dd>
        <dt>Distance</dt>
        <dd>{request.distanceKm !== null ? `About ${request.distanceKm} km` : "Unknown"}</dd>
        <dt>Needed by</dt>
        <dd>{request.neededBy ? fmtDate(request.neededBy) : "Not specified"}</dd>
      </dl>

      {isOpen &&
        (offered ? (
          <div className="flex flex-col gap-2">
            <Alert>
              <AlertTitle>Thank you for offering to donate.</AlertTitle>
              <AlertDescription>The blood bank will contact you if they need you.</AlertDescription>
            </Alert>
            <Button variant="outline" disabled={withdraw.isPending} onClick={() => withdraw.mutate(request.id)}>
              {withdraw.isPending ? "Withdrawing…" : "I can't donate after all"}
            </Button>
          </div>
        ) : (
          <Button disabled={respond.isPending} onClick={() => respond.mutate(request.id)}>
            {respond.isPending ? "Sending…" : "I can donate"}
          </Button>
        ))}

      {notEligible ? (
        <Alert variant="destructive">
          <AlertTitle>You can&apos;t donate right now</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {notEligible.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : (
        respond.isError && <p className="text-sm text-destructive">{errorText(respond.error, "Couldn't send.")}</p>
      )}
      {withdraw.isError && <p className="text-sm text-destructive">{errorText(withdraw.error, "Couldn't withdraw.")}</p>}

      <p className="text-xs">Your phone number and exact location are never shared with the requester.</p>
    </div>
  );
}

export function RequestDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  useRequestRoom(id);
  const query = useRequestDetail(id);

  if (query.isPending) return <p className="text-sm">Loading…</p>;
  if (query.isError) {
    const notFound = query.error instanceof ApiError && query.error.status === 404;
    return (
      <div className="flex flex-col gap-3">
        <Alert variant="destructive">
          <AlertDescription>
            {notFound ? "This request doesn't exist or you can't view it." : `Couldn't load the request. (${query.error.message})`}
          </AlertDescription>
        </Alert>
        <Link href="/requests" className="text-sm underline">
          Back to my requests
        </Link>
      </div>
    );
  }

  return query.data.view === "owner" ? (
    <OwnerView request={query.data.request} responses={query.data.responses} />
  ) : (
    <DonorView request={query.data.request} />
  );
}
