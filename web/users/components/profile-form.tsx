"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BLOOD_GROUPS,
  GENDERS,
  donorProfileInputSchema,
  type DonorProfileDTO,
  type DonorProfileInput,
} from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/lib/api";
import { useSaveProfile } from "@/lib/queries/me";

const GENDER_LABELS: Record<(typeof GENDERS)[number], string> = {
  male: "Male",
  female: "Female",
  other: "Other",
};

const bloodGroupItems = BLOOD_GROUPS.map((g) => ({ value: g, label: g }));
const genderItems = GENDERS.map((g) => ({ value: g, label: GENDER_LABELS[g] }));

function toFormValues(profile: DonorProfileDTO | null): Partial<DonorProfileInput> {
  if (!profile) return { latitude: null, longitude: null, lastDonationDate: null };
  return {
    bloodGroup: profile.bloodGroup,
    dateOfBirth: profile.dateOfBirth,
    gender: profile.gender,
    weightKg: profile.weightKg,
    city: profile.city,
    latitude: profile.latitude,
    longitude: profile.longitude,
    lastDonationDate: profile.lastDonationDate,
  };
}

type LocationState = "idle" | "locating" | "denied" | "unsupported";

// TODO(ui): form layout pending; plain ShadCN fields for now.
export function ProfileForm({ profile }: { profile: DonorProfileDTO | null }) {
  const router = useRouter();
  const save = useSaveProfile();
  const [locationState, setLocationState] = useState<LocationState>("idle");

  const form = useForm<DonorProfileInput>({
    resolver: zodResolver(donorProfileInputSchema),
    defaultValues: toFormValues(profile),
  });
  const { register, control, handleSubmit, setValue, formState } = form;
  const latitude = useWatch({ control, name: "latitude" });
  const hasLocation = latitude !== null && latitude !== undefined;

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationState("unsupported");
      return;
    }
    setLocationState("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValue("latitude", coords.latitude, { shouldDirty: true });
        setValue("longitude", coords.longitude, { shouldDirty: true });
        setLocationState("idle");
      },
      () => setLocationState("denied"),
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  };

  const onSubmit = handleSubmit(async (values) => {
    await save.mutateAsync(values);
    router.push("/profile");
  });

  const errors = formState.errors;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <FieldGroup>
        <Field data-invalid={!!errors.bloodGroup}>
          <FieldLabel htmlFor="bloodGroup">Blood group</FieldLabel>
          <Controller
            control={control}
            name="bloodGroup"
            render={({ field }) => (
              <Select items={bloodGroupItems} value={field.value ?? null} onValueChange={(v) => field.onChange(v)}>
                <SelectTrigger id="bloodGroup" aria-invalid={!!errors.bloodGroup}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {bloodGroupItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.bloodGroup]} />
        </Field>

        <Field data-invalid={!!errors.dateOfBirth}>
          <FieldLabel htmlFor="dateOfBirth">Date of birth</FieldLabel>
          <Input id="dateOfBirth" type="date" aria-invalid={!!errors.dateOfBirth} {...register("dateOfBirth")} />
          <FieldError errors={[errors.dateOfBirth]} />
        </Field>

        <Field data-invalid={!!errors.gender}>
          <FieldLabel htmlFor="gender">Gender</FieldLabel>
          <FieldDescription>Used only to work out the gap needed between donations.</FieldDescription>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <Select items={genderItems} value={field.value ?? null} onValueChange={(v) => field.onChange(v)}>
                <SelectTrigger id="gender" aria-invalid={!!errors.gender}>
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
            )}
          />
          <FieldError errors={[errors.gender]} />
        </Field>

        <Field data-invalid={!!errors.weightKg}>
          <FieldLabel htmlFor="weightKg">Weight (kg)</FieldLabel>
          <Input
            id="weightKg"
            type="number"
            inputMode="numeric"
            aria-invalid={!!errors.weightKg}
            {...register("weightKg", { valueAsNumber: true })}
          />
          <FieldError errors={[errors.weightKg]} />
        </Field>

        <Field data-invalid={!!errors.city}>
          <FieldLabel htmlFor="city">City</FieldLabel>
          <Input id="city" autoComplete="address-level2" aria-invalid={!!errors.city} {...register("city")} />
          <FieldError errors={[errors.city]} />
        </Field>

        <Field data-invalid={!!errors.latitude}>
          <FieldLabel>Location</FieldLabel>
          <FieldDescription>
            Used to sort nearby requests and blood banks. Other users never see your exact location.
          </FieldDescription>
          <div className="flex items-center gap-3">
            <Button type="button" variant="outline" onClick={useMyLocation} disabled={locationState === "locating"}>
              {locationState === "locating" ? "Locating…" : hasLocation ? "Update my location" : "Use my location"}
            </Button>
            <span className="text-sm">
              {hasLocation ? "Location saved" : "Not set (optional)"}
            </span>
          </div>
          {locationState === "denied" && <FieldError>Location permission was denied.</FieldError>}
          {locationState === "unsupported" && <FieldError>This browser can&apos;t share location.</FieldError>}
          <FieldError errors={[errors.latitude]} />
        </Field>

        <Field data-invalid={!!errors.lastDonationDate}>
          <FieldLabel htmlFor="lastDonationDate">Last whole-blood donation</FieldLabel>
          <FieldDescription>Leave empty if you have never donated.</FieldDescription>
          <Input
            id="lastDonationDate"
            type="date"
            aria-invalid={!!errors.lastDonationDate}
            {...register("lastDonationDate", { setValueAs: (v: string) => (v === "" ? null : v) })}
          />
          <FieldError errors={[errors.lastDonationDate]} />
        </Field>
      </FieldGroup>

      {save.error && (
        <Alert variant="destructive">
          <AlertDescription>
            {save.error instanceof ApiError ? save.error.message : "Could not save your profile. Try again."}
          </AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={formState.isSubmitting}>
        {formState.isSubmitting ? "Saving…" : profile ? "Save changes" : "Save profile"}
      </Button>
    </form>
  );
}
