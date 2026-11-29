"use client";

import { useState } from "react";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import type { BloodGroup } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldLabel } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { OptionSelect } from "@/components/bank-select";
import { LoadError, Loading } from "@/components/query-state";
import { Pager } from "@/components/pager";
import { bloodGroupOptions } from "@/lib/labels";
import { useDonors } from "@/lib/queries/admin";

const yesNo = [
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
] as const;

// TODO(ui): directory design pending.
export function DonorsView() {
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(null);
  const [city, setCity] = useState("");
  const [eligible, setEligible] = useState<"true" | "false" | null>(null);
  const [available, setAvailable] = useState<"true" | "false" | null>(null);
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const q = useDonors({ bloodGroup, city: city.trim() || null, eligible, available, q: term.trim() || null, page });
  const reset = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-56">
          <FieldLabel htmlFor="dn-q">Name or email</FieldLabel>
          <Input id="dn-q" value={term} onChange={(e) => reset(setTerm)(e.target.value)} />
        </Field>
        <OptionSelect id="dn-group" label="Blood group" value={bloodGroup} options={bloodGroupOptions} onChange={reset(setBloodGroup)} anyLabel="All groups" />
        <Field className="w-40">
          <FieldLabel htmlFor="dn-city">City</FieldLabel>
          <Input id="dn-city" value={city} onChange={(e) => reset(setCity)(e.target.value)} />
        </Field>
        <OptionSelect id="dn-eligible" label="Eligible today" value={eligible} options={yesNo} onChange={reset(setEligible)} anyLabel="Any" />
        <OptionSelect id="dn-available" label="Available" value={available} options={yesNo} onChange={reset(setAvailable)} anyLabel="Any" />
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
                <TableHead>Donor</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Last donation</TableHead>
                <TableHead>Eligible today</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {q.data.data.map((d) => (
                <TableRow key={d.userId}>
                  <TableCell>
                    {d.firstName ?? "—"} <span className="text-xs">{d.email}</span>
                  </TableCell>
                  <TableCell>{d.bloodGroup}</TableCell>
                  <TableCell>{d.city}</TableCell>
                  <TableCell>{d.isAvailable ? "Yes" : "No"}</TableCell>
                  <TableCell>{d.lastDonationDate ? format(parseISO(d.lastDonationDate), "d MMM yyyy") : "Never"}</TableCell>
                  <TableCell title={d.reasons.join(" ")}>
                    {d.eligible
                      ? "Yes"
                      : d.nextEligibleDate
                        ? `From ${format(parseISO(d.nextEligibleDate), "d MMM")}`
                        : "No"}
                  </TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/donations/new?donorId=${d.userId}`} />}>
                      Record donation
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {q.data.data.length === 0 && <p className="text-sm">No donors match.</p>}
          <Pager meta={q.data.meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
