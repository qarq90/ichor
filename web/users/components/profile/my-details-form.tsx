"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { BLOOD_GROUPS, GENDERS, myDetailsSchema, type MyDetails } from "@haema/shared";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { ConfirmDialog } from "@/components/settings/confirm-dialog";
import { SaveBar } from "@/components/settings/save-bar";
import { Section } from "@/components/settings/section";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { GENDER_LABELS } from "@/data/profile";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { useMyProfile, useSaveMyDetails } from "@/lib/queries/profile";
import type { MyProfile } from "@/types/profile";

/** "My details" on the profile (spec §2.3). Saving recalculates eligibility on the server. */
export function MyDetailsForm() {
    const profile = useMyProfile();

    return (
        <Section
            title="My details"
            description="Used to match you with requests and to work out when you can donate. Only you and the blood banks you donate with see them."
        >
            <div id="my-details" className="scroll-mt-8" />
            {profile.isPending && <DetailsSkeleton />}
            {profile.isError && (
                <>
                    <QueryProblem
                        error={profile.error}
                        onRetry={() => void profile.refetch()}
                        notConnected="Your details will load and save here once the Haema API is connected. The fields are locked until then."
                        className="mb-6"
                    />
                    <DetailsFields profile={null} />
                </>
            )}
            {profile.isSuccess && <DetailsFields profile={profile.data} />}
        </Section>
    );
}

function DetailsFields({ profile }: { profile: MyProfile | null }) {
    const locked = !profile;
    const clerk = useClerk();
    const save = useSaveMyDetails();
    const form = useForm<MyDetails>({
        resolver: zodResolver(myDetailsSchema),
        defaultValues: profile?.details,
    });
    const { isDirty } = form.formState;
    const [pending, setPending] = useState<MyDetails | null>(null);
    // Without saved values every field reads as changed, so only warn once the form is live.
    useUnsavedChangesWarning(isDirty && !locked);

    const savedGroup = profile?.details.bloodGroup;
    const groupStatus = profile?.bloodGroupStatus;
    const bankSetLastDonation = profile?.lastDonationSetBy;

    function submit(values: MyDetails) {
        save.mutate(values, {
            onSuccess: (saved) => {
                form.reset(saved.details);
                toast.success("Your details are saved");
            },
            onError: () => toast.error("We couldn't save your details. Try again."),
        });
    }

    function onSubmit(values: MyDetails) {
        // A blood group change affects matching, so it's confirmed first (D4).
        if (savedGroup && values.bloodGroup !== savedGroup) setPending(values);
        else submit(values);
    }

    const groupLabel = (g: string) => (g === "unknown" ? "I don't know" : g);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <fieldset disabled={locked} className="grid min-w-0 gap-6 sm:grid-cols-2">
                    <FormField
                        control={form.control}
                        name="bloodGroup"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Blood group</FormLabel>
                                <Select value={field.value ?? ""} onValueChange={field.onChange} disabled={locked}>
                                    <FormControl>
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Choose" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {[...BLOOD_GROUPS, "unknown" as const].map((g) => (
                                            <SelectItem key={g} value={g}>
                                                {groupLabel(g)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="dateOfBirth"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Date of birth</FormLabel>
                                <FormControl>
                                    <Input type="date" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="gender"
                        render={({ field }) => (
                            <FormItem className="sm:col-span-2">
                                <FormLabel>Gender</FormLabel>
                                <FormDescription>
                                    Asked only to set the gap between donations: 90 days for men, 120 days otherwise.
                                </FormDescription>
                                <FormControl>
                                    <RadioGroup
                                        value={field.value ?? ""}
                                        onValueChange={field.onChange}
                                        className="flex flex-wrap gap-x-6 gap-y-3 pt-1"
                                    >
                                        {GENDERS.map((g) => (
                                            <label key={g} className="flex cursor-pointer items-center gap-2 text-[15px]">
                                                <RadioGroupItem value={g} />
                                                {GENDER_LABELS[g]}
                                            </label>
                                        ))}
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="weightKg"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Weight</FormLabel>
                                <div className="relative">
                                    <FormControl>
                                        <Input
                                            type="number"
                                            inputMode="numeric"
                                            className="pr-12"
                                            name={field.name}
                                            ref={field.ref}
                                            onBlur={field.onBlur}
                                            value={Number.isFinite(field.value) ? field.value : ""}
                                            onChange={(e) => field.onChange(e.target.valueAsNumber)}
                                        />
                                    </FormControl>
                                    <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted-foreground">
                                        kg
                                    </span>
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="lastDonationDate"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Last donation</FormLabel>
                                <FormControl>
                                    <Input
                                        type="date"
                                        name={field.name}
                                        ref={field.ref}
                                        onBlur={field.onBlur}
                                        value={field.value ?? ""}
                                        onChange={(e) => field.onChange(e.target.value || null)}
                                        readOnly={!!bankSetLastDonation}
                                        aria-readonly={!!bankSetLastDonation}
                                    />
                                </FormControl>
                                {bankSetLastDonation ? (
                                    <FormDescription>Set by your blood bank, {bankSetLastDonation.bankName}</FormDescription>
                                ) : (
                                    <FormDescription>Leave empty if you haven&apos;t donated before.</FormDescription>
                                )}
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>City</FormLabel>
                                <FormControl>
                                    <Input autoComplete="address-level2" {...field} value={field.value ?? ""} />
                                </FormControl>
                                <FormDescription>
                                    Your area on the map is kept to about 1 km, never your exact address.
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="sm:col-span-2">
                        <p className="text-sm font-medium">Phone (optional)</p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5">
                            <p className="text-[15px]">
                                {profile?.phone
                                    ? `${profile.phone.masked}${profile.phone.verified ? " · Verified" : " · Not verified"}`
                                    : "No phone number"}
                            </p>
                            <Button type="button" variant="outline" size="sm" onClick={() => clerk.openUserProfile()}>
                                {profile?.phone ? "Change" : "Add phone"}
                            </Button>
                        </div>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                            Verified with a code. Only needed if you choose to share it with a requester in
                            Settings → Privacy.
                        </p>
                    </div>
                </fieldset>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t pt-5">
                    <SaveBar
                        dirty={isDirty}
                        saving={save.isPending}
                        disabled={locked}
                        onDiscard={() => form.reset(profile?.details)}
                    />
                </div>
            </form>

            {pending && savedGroup && (
                <ConfirmDialog
                    open
                    onOpenChange={(open) => !open && setPending(null)}
                    title={`Change your blood group from ${groupLabel(savedGroup)} to ${groupLabel(pending.bloodGroup)}?`}
                    confirmLabel={pending.bloodGroup === "unknown" ? "Set to I don't know" : `Change to ${pending.bloodGroup}`}
                    onConfirm={() => {
                        submit(pending);
                        setPending(null);
                    }}
                >
                    <p>
                        Haema uses your blood group to decide which patients you&apos;re asked to help. A wrong
                        group could mean you&apos;re asked to donate for someone who can&apos;t receive your
                        blood. The blood bank always tests before using a donation, but a wrong match wastes
                        time in an emergency.
                    </p>
                    {groupStatus?.kind === "confirmed" && (
                        <p>
                            {groupStatus.bankName} confirmed {groupLabel(savedGroup)} on {groupStatus.confirmedOn}.
                            If you change it, your group shows as self-reported until a bank checks it again.
                        </p>
                    )}
                    <p>
                        Offers to donate that the new group can&apos;t cover are withdrawn, and the blood bank is
                        told. Requests you raised don&apos;t change: their blood group is the patient&apos;s.
                    </p>
                    {pending.bloodGroup === "unknown" && (
                        <p>You won&apos;t be matched for any request until a blood bank confirms your group.</p>
                    )}
                </ConfirmDialog>
            )}
        </Form>
    );
}

function DetailsSkeleton() {
    return (
        <div className="grid gap-6 sm:grid-cols-2" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-11 w-full rounded-xl" />
                </div>
            ))}
        </div>
    );
}
