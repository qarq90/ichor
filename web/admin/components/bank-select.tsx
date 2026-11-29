"use client";

import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBanks } from "@/lib/queries/admin";

const ALL = "all";

type BankSelectProps = {
  id: string;
  value: string | null;
  onChange: (bankId: string | null) => void;
  /** Offer "All banks" (filters) vs. require a bank (forms). */
  allowAll?: boolean;
  label?: string;
};

export function BankSelect({ id, value, onChange, allowAll = false, label = "Blood bank" }: BankSelectProps) {
  const banks = useBanks();
  const items = [
    ...(allowAll ? [{ value: ALL, label: "All banks" }] : []),
    ...(banks.data?.data ?? []).map((b) => ({ value: b.id, label: b.name })),
  ];
  return (
    <Field className="min-w-56">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value ?? (allowAll ? ALL : null)}
        onValueChange={(v) => onChange(v === ALL || v === null ? null : v)}
      >
        <SelectTrigger id={id}>
          <SelectValue placeholder={banks.isPending ? "Loading…" : "Choose a bank"} />
        </SelectTrigger>
        <SelectContent>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

type OptionSelectProps<T extends string> = {
  id: string;
  label: string;
  value: T | null;
  options: readonly { value: T; label: string }[];
  onChange: (v: T | null) => void;
  /** Label for the "no filter" choice; omit to require a value. */
  anyLabel?: string;
};

/** Generic select for enum-ish filters and form fields. */
export function OptionSelect<T extends string>({ id, label, value, options, onChange, anyLabel }: OptionSelectProps<T>) {
  const items = [...(anyLabel ? [{ value: ALL, label: anyLabel }] : []), ...options];
  return (
    <Field className="min-w-40">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        items={items}
        value={value ?? (anyLabel ? ALL : null)}
        onValueChange={(v) => onChange(v === ALL || v === null ? null : (v as T))}
      >
        <SelectTrigger id={id}>
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
