"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EligibilitySummary, toEligibilityInput } from "@/components/eligibility-summary";
import { formatIstDateTime } from "@/lib/format";
import { useMe } from "@/lib/queries/me";
import { useDonationHistory } from "@/lib/queries/notifications";

// TODO(ui): history layout pending; plain list for now.
export function DonationHistory() {
  const me = useMe();
  const history = useDonationHistory();

  if (history.isPending || me.isPending) return <p className="text-sm">Loading…</p>;
  if (history.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load your donations. ({history.error.message})</AlertDescription>
      </Alert>
    );
  }

  const { donations, totalDonations, lastDonationDate } = history.data;
  const profile = me.data?.profile ?? null;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>
            {totalDonations} {totalDonations === 1 ? "donation" : "donations"} recorded with Haema
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          Last donation: {lastDonationDate ? format(parseISO(lastDonationDate), "d MMM yyyy") : "none yet"}
        </CardContent>
      </Card>

      {profile && <EligibilitySummary input={toEligibilityInput(profile)} />}

      {donations.length === 0 ? (
        <div className="flex flex-col gap-3">
          <p>
            Donations appear here once a blood bank records them. If you donated elsewhere, add the date to your
            profile so your eligibility stays accurate.
          </p>
          <div className="flex gap-2">
            <Button nativeButton={false} render={<Link href="/appointments/new" />}>
              Book a donation
            </Button>
            <Button variant="outline" nativeButton={false} render={<Link href="/onboarding" />}>
              Update last donation date
            </Button>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {donations.map((d) => (
            <li key={d.id} className="border-b py-2 text-sm">
              <div className="font-medium">{formatIstDateTime(d.donatedAt)}</div>
              <div>
                <Link href={`/blood-banks/${d.bankId}`}>{d.bankName}</Link> · {d.volumeMl} ml
                {d.unitsCreated > 0 && ` · became ${d.unitsCreated} ${d.unitsCreated === 1 ? "unit" : "units"}`}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
