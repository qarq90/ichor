"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { COMPONENT_LABELS, DONATION_VOLUMES_ML, type Component, type DonorDirectoryEntryDTO } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { BankSelect, OptionSelect } from "@/components/bank-select";
import { MutationError } from "@/components/query-state";
import { useDonors, useRecordDonation } from "@/lib/queries/admin";

const volumeOptions = DONATION_VOLUMES_ML.map((v) => ({ value: String(v) as "350" | "450", label: `${v} ml` }));
const SEPARATED: Component[] = ["packed_rbc", "ffp", "platelets"];

function DonorPicker({ onPick }: { onPick: (d: DonorDirectoryEntryDTO) => void }) {
  const [term, setTerm] = useState("");
  const results = useDonors({ bloodGroup: null, city: null, eligible: null, available: null, q: term.trim() || null, page: 1 });
  return (
    <Field>
      <FieldLabel htmlFor="donor-search">Find donor (name or email)</FieldLabel>
      <Input id="donor-search" value={term} onChange={(e) => setTerm(e.target.value)} />
      {term.trim().length > 0 && (
        <ul className="text-sm">
          {(results.data?.data ?? []).slice(0, 8).map((d) => (
            <li key={d.userId}>
              <button type="button" className="underline" onClick={() => onPick(d)}>
                {d.firstName ?? "—"} · {d.email} · {d.bloodGroup} · {d.city}
              </button>
            </li>
          ))}
          {results.data?.data.length === 0 && <li>No donors match.</li>}
        </ul>
      )}
    </Field>
  );
}

// TODO(ui): form layout pending.
export function RecordDonationForm() {
  const params = useSearchParams();
  const appointmentId = params.get("appointmentId");
  const linkedDonorId = params.get("donorId");
  const linked = useDonors({ bloodGroup: null, city: null, eligible: null, available: null, q: null, userId: linkedDonorId, page: 1 });

  const [picked, setPicked] = useState<DonorDirectoryEntryDTO | null>(null);
  const donor = picked ?? (linkedDonorId ? (linked.data?.data[0] ?? null) : null);
  const [bankId, setBankId] = useState<string | null>(params.get("bankId"));
  const [volume, setVolume] = useState<"350" | "450">("350");
  const [mode, setMode] = useState<"whole" | "separated">("whole");
  const [parts, setParts] = useState<Set<Component>>(new Set(["packed_rbc", "ffp"]));
  const [donatedAt, setDonatedAt] = useState("");
  const record = useRecordDonation();

  const components: Component[] = mode === "whole" ? ["whole_blood"] : [...parts];
  const ready = donor && bankId && components.length > 0;

  if (record.isSuccess) {
    return (
      <Alert>
        <AlertTitle>Donation recorded</AlertTitle>
        <AlertDescription>
          {record.data.unitIds.length} unit(s) added to inventory. <Link href="/appointments">Back to appointments</Link> ·{" "}
          <button type="button" className="underline" onClick={() => { record.reset(); setPicked(null); }}>
            Record another
          </button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {donor ? (
        <div className="text-sm">
          Donor: <strong>{donor.firstName ?? "—"}</strong> · {donor.email} · {donor.bloodGroup} · {donor.city}
          {!appointmentId && (
            <button type="button" className="ml-2 underline" onClick={() => setPicked(null)}>
              change
            </button>
          )}
          {!donor.eligible && (
            <Alert variant="destructive" className="mt-2">
              <AlertTitle>Our rules say this donor isn&apos;t eligible today</AlertTitle>
              <AlertDescription>{donor.reasons.join(" ")} Staff make the final call.</AlertDescription>
            </Alert>
          )}
        </div>
      ) : linkedDonorId && linked.isPending ? (
        <p className="text-sm">Loading donor…</p>
      ) : (
        <DonorPicker onPick={setPicked} />
      )}

      {appointmentId && <p className="text-sm">Linked to their appointment; it will be marked donated.</p>}

      <BankSelect id="d-bank" value={bankId} onChange={setBankId} />
      <OptionSelect id="d-volume" label="Volume" value={volume} options={volumeOptions} onChange={(v) => v && setVolume(v)} />

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Collected as</legend>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="mode" checked={mode === "whole"} onChange={() => setMode("whole")} /> Whole blood (1 unit)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="radio" name="mode" checked={mode === "separated"} onChange={() => setMode("separated")} /> Separated into
          components
        </label>
        {mode === "separated" && (
          <div className="flex flex-wrap gap-4 pl-6">
            {SEPARATED.map((c) => (
              <label key={c} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={parts.has(c)}
                  onCheckedChange={(v) =>
                    setParts((s) => {
                      const next = new Set(s);
                      if (v === true) next.add(c);
                      else next.delete(c);
                      return next;
                    })
                  }
                />
                {COMPONENT_LABELS[c]}
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <Field className="w-64">
        <FieldLabel htmlFor="d-when">Donated at</FieldLabel>
        <FieldDescription>Leave empty for now. Uses this computer&apos;s time zone.</FieldDescription>
        <Input id="d-when" type="datetime-local" value={donatedAt} onChange={(e) => setDonatedAt(e.target.value)} />
      </Field>

      <MutationError error={record.error} />
      <Button
        disabled={!ready || record.isPending}
        onClick={() =>
          record.mutate({
            donorId: donor!.userId,
            bankId: bankId!,
            appointmentId,
            donatedAt: (donatedAt ? new Date(donatedAt) : new Date()).toISOString(),
            volumeMl: Number(volume) as 350 | 450,
            components,
          })
        }
      >
        {record.isPending ? "Recording…" : "Record donation"}
      </Button>
    </div>
  );
}
