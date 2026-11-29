"use client";

import { useState } from "react";
import { GENDERS, type Gender } from "@haema/shared";
import { Input } from "@/components/ui/input";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EligibilitySummary, toEligibilityInput } from "@/components/eligibility-summary";
import { useMe } from "@/lib/queries/me";

const genderItems = GENDERS.map((g) => ({ value: g, label: g[0]!.toUpperCase() + g.slice(1) }));

type Values = { dateOfBirth: string; gender: Gender | null; weightKg: string; lastDonationDate: string };

// TODO(ui): checker layout pending.
export function EligibilityChecker() {
  const me = useMe();
  const [values, setValues] = useState<Values>({ dateOfBirth: "", gender: null, weightKg: "", lastDonationDate: "" });
  const [prefilled, setPrefilled] = useState(false);

  // Signed-in donors start from their saved profile; they can still try other values.
  // Adjusting state during render (once) avoids an extra effect-driven render pass.
  const profile = me.data?.profile;
  if (profile && !prefilled) {
    setPrefilled(true);
    setValues({
      dateOfBirth: profile.dateOfBirth,
      gender: profile.gender,
      weightKg: String(profile.weightKg),
      lastDonationDate: profile.lastDonationDate ?? "",
    });
  }

  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((v) => ({ ...v, [key]: value }));
  const weight = Number(values.weightKg);
  const complete = values.dateOfBirth !== "" && values.gender !== null && values.weightKg !== "" && weight > 0;

  return (
    <div className="flex flex-col gap-6">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="dob">Date of birth</FieldLabel>
          <Input id="dob" type="date" value={values.dateOfBirth} onChange={(e) => set("dateOfBirth", e.target.value)} />
        </Field>
        <Field>
          <FieldLabel htmlFor="gender">Gender</FieldLabel>
          <Select items={genderItems} value={values.gender} onValueChange={(v) => set("gender", v)}>
            <SelectTrigger id="gender">
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {genderItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="weight">Weight (kg)</FieldLabel>
          <Input
            id="weight"
            type="number"
            inputMode="numeric"
            value={values.weightKg}
            onChange={(e) => set("weightKg", e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="last">Last whole-blood donation (optional)</FieldLabel>
          <Input
            id="last"
            type="date"
            value={values.lastDonationDate}
            onChange={(e) => set("lastDonationDate", e.target.value)}
          />
        </Field>
      </FieldGroup>

      {complete && values.gender ? (
        <EligibilitySummary
          input={toEligibilityInput({
            dateOfBirth: values.dateOfBirth,
            gender: values.gender,
            weightKg: weight,
            lastDonationDate: values.lastDonationDate || null,
          })}
        />
      ) : (
        <p className="text-sm">Fill in your details to see if you can donate.</p>
      )}
    </div>
  );
}
