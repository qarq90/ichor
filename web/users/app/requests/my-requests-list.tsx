"use client";

import { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Pager } from "@/components/pager";
import { NeedLabel, StatusLabel, UrgencyLabel } from "@/components/request-labels";
import { useMyRequests } from "@/lib/queries/requests";

// TODO(ui): list design pending; plain cards for now.
export function MyRequestsList() {
  const [page, setPage] = useState(1);
  const query = useMyRequests(page);

  if (query.isPending) return <p className="text-sm">Loading…</p>;
  if (query.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load your requests. ({query.error.message})</AlertDescription>
      </Alert>
    );
  }
  if (query.data.data.length === 0) return <p>You haven&apos;t requested blood yet.</p>;

  return (
    <div className="flex flex-col gap-3">
      {query.data.data.map((r) => (
        <Link key={r.id} href={`/requests/${r.id}`}>
          <Card>
            <CardHeader>
              <CardTitle>
                <NeedLabel unitsNeeded={r.unitsNeeded} component={r.component} bloodGroup={r.bloodGroup} />
              </CardTitle>
              <CardDescription>
                {r.hospitalName}, {r.city} · raised {format(parseISO(r.createdAt), "d MMM yyyy")}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-x-4 gap-y-1">
              <StatusLabel status={r.status} />
              <UrgencyLabel urgency={r.urgency} />
              <span className="text-sm">
                {r.responseCount} {r.responseCount === 1 ? "donor" : "donors"} offered
              </span>
              {!r.document && <span className="text-sm">No document yet</span>}
            </CardContent>
          </Card>
        </Link>
      ))}
      <Pager meta={query.data.meta} onPage={setPage} />
    </div>
  );
}
