"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { DonorProfileDTO } from "@haema/shared";
import { MeGate } from "@/components/me-gate";
import { EligibilitySummary, toEligibilityInput } from "@/components/eligibility-summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useSetAvailability } from "@/lib/queries/me";

const formatDate = (iso: string) => format(parseISO(iso), "d MMM yyyy");

function AvailabilityToggle({ profile }: { profile: DonorProfileDTO }) {
  const setAvailability = useSetAvailability();
  // Show the pending value immediately; the cache updates when the server confirms.
  const checked = setAvailability.isPending ? !!setAvailability.variables?.isAvailable : profile.isAvailable;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3">
        <Switch
          id="availability"
          checked={checked}
          disabled={setAvailability.isPending}
          onCheckedChange={(isAvailable) => setAvailability.mutate({ isAvailable })}
        />
        <Label htmlFor="availability">{checked ? "Available to donate" : "Not available right now"}</Label>
      </div>
      <p className="text-xs">When off, you won&apos;t get alerts about new requests.</p>
      {setAvailability.isError && <p className="text-sm text-destructive">Couldn&apos;t update. Try again.</p>}
    </div>
  );
}

// TODO(ui): profile layout pending; plain card for now.
export function ProfileContent() {
  return (
    <MeGate>
      {(me) =>
        !me.profile ? (
          <div className="flex flex-col gap-4">
            <h1 className="text-xl font-semibold">Welcome{me.firstName ? `, ${me.firstName}` : ""}</h1>
            <p>Set up your donor profile to see requests you can help with.</p>
            <Button nativeButton={false} render={<Link href="/onboarding" />}>Set up profile</Button>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <h1 className="text-xl font-semibold">My profile</h1>

            <Card>
              <CardHeader>
                <CardTitle>Donor details</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <dt>Blood group</dt>
                  <dd>{me.profile.bloodGroup}</dd>
                  <dt>Date of birth</dt>
                  <dd>{formatDate(me.profile.dateOfBirth)}</dd>
                  <dt>Weight</dt>
                  <dd>{me.profile.weightKg} kg</dd>
                  <dt>City</dt>
                  <dd>{me.profile.city}</dd>
                  <dt>Location</dt>
                  <dd>{me.profile.latitude !== null ? "Saved" : "Not set"}</dd>
                  <dt>Last donation</dt>
                  <dd>{me.profile.lastDonationDate ? formatDate(me.profile.lastDonationDate) : "Never"}</dd>
                </dl>
              </CardContent>
            </Card>

            <AvailabilityToggle profile={me.profile} />

            <EligibilitySummary input={toEligibilityInput(me.profile)} />

            <Button variant="outline" nativeButton={false} render={<Link href="/onboarding" />}>
              Edit profile
            </Button>
          </div>
        )
      }
    </MeGate>
  );
}
