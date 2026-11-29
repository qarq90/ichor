"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDistanceToNow, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Pager } from "@/components/pager";
import { NeedLabel, UrgencyLabel } from "@/components/request-labels";
import { useMe } from "@/lib/queries/me";
import { useFeed } from "@/lib/queries/requests";

// TODO(ui): feed design pending; plain cards for now.
export function FeedList() {
  const me = useMe();
  const [page, setPage] = useState(1);
  const hasProfile = !!me.data?.profile;
  const feed = useFeed(page, hasProfile);

  if (me.isPending) return <p className="text-sm">Loading…</p>;
  if (me.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load your account. ({me.error.message})</AlertDescription>
      </Alert>
    );
  }
  if (!hasProfile) {
    return (
      <div className="flex flex-col gap-3">
        <p>Set up your donor profile to see requests that match your blood group.</p>
        <Button nativeButton={false} render={<Link href="/onboarding" />}>
          Set up profile
        </Button>
      </div>
    );
  }
  if (feed.isPending) return <p className="text-sm">Loading…</p>;
  if (feed.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load requests. ({feed.error.message})</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {!me.data.profile?.isAvailable && (
        <Alert>
          <AlertDescription>
            You&apos;re marked as not available, so you won&apos;t get alerts. <Link href="/profile">Change this</Link>
          </AlertDescription>
        </Alert>
      )}
      {feed.data.data.length === 0 && <p>No open requests match your blood group right now.</p>}
      {feed.data.data.map((r) => (
        <Link key={r.id} href={`/requests/${r.id}`}>
          <Card>
            <CardHeader>
              <CardTitle>
                <NeedLabel unitsNeeded={r.unitsNeeded} component={r.component} bloodGroup={r.bloodGroup} />
              </CardTitle>
              <CardDescription>
                {r.hospitalName}, {r.city}
                {r.distanceKm !== null && ` · about ${r.distanceKm} km`}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              <UrgencyLabel urgency={r.urgency} />
              <span>{formatDistanceToNow(parseISO(r.createdAt), { addSuffix: true })}</span>
              {r.myResponse === "offered" && <span>You offered to donate</span>}
            </CardContent>
          </Card>
        </Link>
      ))}
      <Pager meta={feed.data.meta} onPage={setPage} />
    </div>
  );
}
