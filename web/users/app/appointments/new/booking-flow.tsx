"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { bookableDates, istTime, type BloodGroup } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EligibilitySummary, toEligibilityInput } from "@/components/eligibility-summary";
import { ApiError } from "@/lib/api";
import { formatDay, formatIstDateTime } from "@/lib/format";
import { useMe } from "@/lib/queries/me";
import { useBloodBanks } from "@/lib/queries/blood-banks";
import { useBankSlots, useBookAppointment } from "@/lib/queries/appointments";

const NO_GROUP: BloodGroup | null = null;

// TODO(ui): booking flow design pending; plain controls for now.
export function BookingFlow() {
  const router = useRouter();
  const me = useMe();
  const profile = me.data?.profile ?? null;
  const point =
    profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;
  const banks = useBloodBanks({ point, bloodGroup: NO_GROUP, page: 1 });

  const [bankId, setBankId] = useState<string | null>(useSearchParams().get("bankId"));
  const [dates] = useState(() => bookableDates(new Date()));
  const [date, setDate] = useState<string>(dates[0]!);
  const [startsAt, setStartsAt] = useState<string | null>(null);

  const slots = useBankSlots(bankId, date);
  const book = useBookAppointment();

  if (me.isPending) return <p className="text-sm">Loading…</p>;
  if (!profile) {
    return (
      <div className="flex flex-col gap-3">
        <p>Set up your donor profile before booking a donation.</p>
        <Button nativeButton={false} render={<Link href="/onboarding" />}>
          Set up profile
        </Button>
      </div>
    );
  }

  const bankItems = (banks.data?.data ?? []).map((b) => ({
    value: b.id,
    label: b.distanceKm !== null ? `${b.name} (${b.distanceKm} km)` : b.name,
  }));
  const selectedBank = banks.data?.data.find((b) => b.id === bankId) ?? null;
  const ineligible =
    book.error instanceof ApiError && book.error.code === "NOT_ELIGIBLE"
      ? ((book.error.details as { reasons?: string[] } | undefined)?.reasons ?? [])
      : null;

  const confirm = () => {
    if (!bankId || !startsAt) return;
    book.mutate({ bankId, startsAt }, { onSuccess: () => router.push("/appointments") });
  };

  return (
    <div className="flex flex-col gap-6">
      <EligibilitySummary input={toEligibilityInput(profile)} />

      <Field>
        <FieldLabel htmlFor="bank">Blood bank</FieldLabel>
        <Select
          items={bankItems}
          value={bankId}
          onValueChange={(v) => {
            setBankId(v);
            setStartsAt(null);
          }}
        >
          <SelectTrigger id="bank">
            <SelectValue placeholder={banks.isPending ? "Loading…" : "Choose a blood bank"} />
          </SelectTrigger>
          <SelectContent>
            {bankItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedBank && <p className="text-sm">{selectedBank.address}</p>}
      </Field>

      {bankId && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Day</legend>
          <div className="flex flex-wrap gap-2">
            {dates.map((d) => (
              <Button
                key={d}
                size="sm"
                variant={d === date ? "default" : "outline"}
                aria-pressed={d === date}
                onClick={() => {
                  setDate(d);
                  setStartsAt(null);
                }}
              >
                {formatDay(d)}
              </Button>
            ))}
          </div>
        </fieldset>
      )}

      {bankId && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">
            Time (IST){slots.data && ` · donation hours ${slots.data.opens}–${slots.data.closes}`}
          </legend>
          {slots.isPending ? (
            <p className="text-sm">Loading slots…</p>
          ) : slots.isError ? (
            <p className="text-sm text-destructive">Couldn&apos;t load slots. ({slots.error.message})</p>
          ) : slots.data.slots.length === 0 ? (
            <p className="text-sm">No slots left on this day. Try another day.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {slots.data.slots.map((s) => (
                <Button
                  key={s.startsAt}
                  size="sm"
                  variant={s.startsAt === startsAt ? "default" : "outline"}
                  aria-pressed={s.startsAt === startsAt}
                  disabled={s.available === 0}
                  onClick={() => setStartsAt(s.startsAt)}
                >
                  {istTime(new Date(s.startsAt))}
                  <span className="text-xs">{s.available === 0 ? " full" : ` · ${s.available} left`}</span>
                </Button>
              ))}
            </div>
          )}
        </fieldset>
      )}

      {ineligible ? (
        <Alert variant="destructive">
          <AlertTitle>You won&apos;t be eligible to donate on that day</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {ineligible.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      ) : (
        book.isError && (
          <Alert variant="destructive">
            <AlertDescription>
              {book.error instanceof ApiError ? book.error.message : "Couldn't book. Try again."}
            </AlertDescription>
          </Alert>
        )
      )}

      <Button disabled={!bankId || !startsAt || book.isPending} onClick={confirm}>
        {book.isPending
          ? "Booking…"
          : startsAt && selectedBank
            ? `Book ${formatIstDateTime(startsAt)} at ${selectedBank.name}`
            : "Choose a blood bank, day and time"}
      </Button>
    </div>
  );
}
