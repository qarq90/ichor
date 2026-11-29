"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BLOOD_GROUPS,
  COMPONENTS,
  COMPONENT_LABELS,
  MAX_UNITS_PER_REQUEST,
  URGENCIES,
  URGENCY_LABELS,
  createBloodRequestSchema,
  type CreateBloodRequestInput,
} from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DocumentPicker } from "@/components/document-picker";
import { ApiError } from "@/lib/api";
import { useMe } from "@/lib/queries/me";
import { useCreateRequest, useUploadRequestDocument } from "@/lib/queries/requests";

const bloodGroupItems = BLOOD_GROUPS.map((g) => ({ value: g, label: g }));
const componentItems = COMPONENTS.map((c) => ({ value: c, label: COMPONENT_LABELS[c] }));
const urgencyItems = URGENCIES.map((u) => ({ value: u, label: URGENCY_LABELS[u] }));

const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v);

type SelectFieldProps<T extends string> = {
  id: string;
  items: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T | null) => void;
  invalid: boolean;
};

function SelectField<T extends string>({ id, items, value, onChange, invalid }: SelectFieldProps<T>) {
  return (
    <Select items={items} value={value ?? null} onValueChange={(v) => onChange(v as T | null)}>
      <SelectTrigger id={id} aria-invalid={invalid}>
        <SelectValue placeholder="Select" />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Waits for the profile so the city default is known when the form mounts. */
export function RequestForm() {
  const me = useMe();
  if (me.isPending) return <p className="text-sm">Loading…</p>;
  return <RequestFormInner defaultCity={me.data?.profile?.city ?? ""} />;
}

// TODO(ui): form layout pending; plain ShadCN fields for now.
function RequestFormInner({ defaultCity }: { defaultCity: string }) {
  const router = useRouter();
  const create = useCreateRequest();
  const upload = useUploadRequestDocument();
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const { register, control, handleSubmit, setValue, formState } = useForm<CreateBloodRequestInput>({
    resolver: zodResolver(createBloodRequestSchema),
    defaultValues: {
      unitsNeeded: 1,
      urgency: "normal",
      component: "whole_blood",
      city: defaultCity,
      latitude: null,
      longitude: null,
      neededBy: null,
      notes: null,
    },
  });
  const latitude = useWatch({ control, name: "latitude" });
  const errors = formState.errors;

  const useCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationError("This browser can't share location.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValue("latitude", coords.latitude);
        setValue("longitude", coords.longitude);
        setLocating(false);
      },
      () => {
        setLocationError("Location permission was denied.");
        setLocating(false);
      },
      { timeout: 10_000 },
    );
  };

  const onSubmit = handleSubmit(async (values) => {
    if (fileError) return;
    const created = await create.mutateAsync(values);
    if (file) {
      try {
        await upload.mutateAsync({ id: created.id, file });
      } catch {
        // The request exists; the detail page lets the requester retry the upload.
        router.push(`/requests/${created.id}?upload=failed`);
        return;
      }
    }
    router.push(`/requests/${created.id}`);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Field data-invalid={!!errors.patientName}>
          <FieldLabel htmlFor="patientName">Patient name</FieldLabel>
          <FieldDescription>Only you and the blood bank see this.</FieldDescription>
          <Input id="patientName" aria-invalid={!!errors.patientName} {...register("patientName")} />
          <FieldError errors={[errors.patientName]} />
        </Field>

        <Field data-invalid={!!errors.bloodGroup}>
          <FieldLabel htmlFor="bloodGroup">Blood group needed</FieldLabel>
          <Controller
            control={control}
            name="bloodGroup"
            render={({ field }) => (
              <SelectField id="bloodGroup" items={bloodGroupItems} value={field.value} onChange={field.onChange} invalid={!!errors.bloodGroup} />
            )}
          />
          <FieldError errors={[errors.bloodGroup]} />
        </Field>

        <Field data-invalid={!!errors.component}>
          <FieldLabel htmlFor="component">What is needed</FieldLabel>
          <Controller
            control={control}
            name="component"
            render={({ field }) => (
              <SelectField id="component" items={componentItems} value={field.value} onChange={field.onChange} invalid={!!errors.component} />
            )}
          />
          <FieldError errors={[errors.component]} />
        </Field>

        <Field data-invalid={!!errors.unitsNeeded}>
          <FieldLabel htmlFor="unitsNeeded">Units</FieldLabel>
          <Input
            id="unitsNeeded"
            type="number"
            min={1}
            max={MAX_UNITS_PER_REQUEST}
            inputMode="numeric"
            aria-invalid={!!errors.unitsNeeded}
            {...register("unitsNeeded", { valueAsNumber: true })}
          />
          <FieldError errors={[errors.unitsNeeded]} />
        </Field>

        <Field data-invalid={!!errors.urgency}>
          <FieldLabel htmlFor="urgency">Urgency</FieldLabel>
          <Controller
            control={control}
            name="urgency"
            render={({ field }) => (
              <SelectField id="urgency" items={urgencyItems} value={field.value} onChange={field.onChange} invalid={!!errors.urgency} />
            )}
          />
          <FieldError errors={[errors.urgency]} />
        </Field>

        <Field data-invalid={!!errors.neededBy}>
          <FieldLabel htmlFor="neededBy">Needed by (optional)</FieldLabel>
          <Input
            id="neededBy"
            type="date"
            aria-invalid={!!errors.neededBy}
            {...register("neededBy", { setValueAs: nullIfEmpty })}
          />
          <FieldError errors={[errors.neededBy]} />
        </Field>

        <Field data-invalid={!!errors.hospitalName}>
          <FieldLabel htmlFor="hospitalName">Hospital</FieldLabel>
          <Input id="hospitalName" aria-invalid={!!errors.hospitalName} {...register("hospitalName")} />
          <FieldError errors={[errors.hospitalName]} />
        </Field>

        <Field data-invalid={!!errors.city}>
          <FieldLabel htmlFor="city">City</FieldLabel>
          <Input id="city" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
          <FieldError errors={[errors.city]} />
        </Field>

        <Field data-invalid={!!errors.latitude}>
          <FieldLabel>Hospital location (optional)</FieldLabel>
          <FieldDescription>If you are at the hospital, this helps alert the nearest donors first.</FieldDescription>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={useCurrentLocation} disabled={locating}>
              {locating ? "Locating…" : latitude !== null ? "Update location" : "Use my current location"}
            </Button>
            <span className="text-sm">{latitude !== null ? "Location set" : "Not set"}</span>
          </div>
          {locationError && <FieldError>{locationError}</FieldError>}
          <FieldError errors={[errors.latitude]} />
        </Field>

        <Field data-invalid={!!errors.contactPhone}>
          <FieldLabel htmlFor="contactPhone">Contact phone</FieldLabel>
          <FieldDescription>Shared only with the blood bank, never with donors.</FieldDescription>
          <Input
            id="contactPhone"
            type="tel"
            autoComplete="tel"
            aria-invalid={!!errors.contactPhone}
            {...register("contactPhone")}
          />
          <FieldError errors={[errors.contactPhone]} />
        </Field>

        <Field data-invalid={!!errors.notes}>
          <FieldLabel htmlFor="notes">Notes for the blood bank (optional)</FieldLabel>
          <Input id="notes" aria-invalid={!!errors.notes} {...register("notes", { setValueAs: nullIfEmpty })} />
          <FieldError errors={[errors.notes]} />
        </Field>

        <Field data-invalid={!!fileError}>
          <FieldLabel htmlFor="document">Requisition or prescription</FieldLabel>
          <FieldDescription>
            PDF, JPEG or PNG, up to 5 MB. Encrypted before storage; only you and the blood bank can open it.
          </FieldDescription>
          <DocumentPicker
            id="document"
            onChange={(f, err) => {
              setFile(f);
              setFileError(err);
            }}
          />
          {fileError && <FieldError>{fileError}</FieldError>}
        </Field>
      </FieldGroup>

      {create.error && (
        <Alert variant="destructive">
          <AlertDescription>
            {create.error instanceof ApiError ? create.error.message : "Could not send your request. Try again."}
          </AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? (upload.isPending ? "Uploading document…" : "Sending…") : "Send request"}
      </Button>
    </form>
  );
}
