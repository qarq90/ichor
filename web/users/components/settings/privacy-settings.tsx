"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_PRIVACY_SETTINGS, privacySettingsSchema, type PrivacySettings } from "@haema/shared";
import { NotConnected, QueryProblem } from "@/components/not-connected/not-connected";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { RadioGroup } from "@/components/ui/radio-group";
import { VISIBILITY_SUMMARY } from "@/data/privacy";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { useMyProfile } from "@/lib/queries/profile";
import { usePrivacySettings, useSavePrivacySettings } from "@/lib/queries/settings";
import { ConfirmDialog } from "./confirm-dialog";
import { SettingsSkeleton } from "./settings-skeleton";
import { OptionCard } from "./option-card";
import { SaveBar } from "./save-bar";
import { Section } from "./section";

/** The spec's default (D9): the donor's number stays private. */
const DEFAULT_PRIVACY: PrivacySettings = DEFAULT_PRIVACY_SETTINGS;

/** Settings → Privacy: contact sharing, what others see, and download my data (spec §3.2). */
export function PrivacySettingsForm() {
    const query = usePrivacySettings();
    if (query.isPending) return <SettingsSkeleton />;

    return (
        <>
            {query.isError && (
                <QueryProblem
                    error={query.error}
                    onRetry={() => void query.refetch()}
                    notConnected="Your privacy choice will load and save here once the Haema API is connected. Until then it's locked on the default: your number stays private."
                />
            )}
            <ContactSharingForm initial={query.data ?? DEFAULT_PRIVACY} locked={!query.isSuccess} />
            <WhoSeesWhat />
            <DownloadMyData />
        </>
    );
}

function ContactSharingForm({ initial, locked }: { initial: PrivacySettings; locked: boolean }) {
    const save = useSavePrivacySettings();
    const profile = useMyProfile();
    const phone = profile.data?.phone;
    const phoneVerified = !!phone?.verified;
    const form = useForm<PrivacySettings>({
        resolver: zodResolver(privacySettingsSchema),
        defaultValues: initial,
    });
    const { isDirty } = form.formState;
    const [confirmShare, setConfirmShare] = useState(false);
    useUnsavedChangesWarning(isDirty);

    function onSubmit(values: PrivacySettings) {
        save.mutate(values, {
            onSuccess: (saved) => {
                form.reset(saved);
                toast.success("Privacy settings saved");
            },
            onError: () => toast.error("We couldn't save your settings. Try again."),
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <Section
                    title="Contact after a blood bank confirms you"
                    description="When a blood bank confirms you as a donor for a request, choose whether the person who raised it can call you."
                    footer={
                        <SaveBar
                            dirty={isDirty}
                            saving={save.isPending}
                            disabled={locked}
                            onDiscard={() => form.reset(initial)}
                            note="Changing this doesn't affect requests where your number was already shared."
                        />
                    }
                >
                    <fieldset disabled={locked}>
                        <FormField
                            control={form.control}
                            name="contactSharing"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <RadioGroup
                                            aria-label="Contact after a blood bank confirms you"
                                            value={field.value}
                                            onValueChange={(value) => {
                                                if (value === "share_phone") setConfirmShare(true);
                                                else field.onChange(value);
                                            }}
                                            className="gap-3 md:grid-cols-2"
                                        >
                                            <OptionCard
                                                value="private"
                                                title="Keep my number private"
                                                description="The blood bank passes on messages. The requester never sees your number."
                                            />
                                            <ShareOption verified={phoneVerified} />
                                        </RadioGroup>
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </fieldset>
                </Section>
            </form>

            <ConfirmDialog
                open={confirmShare}
                onOpenChange={setConfirmShare}
                title="Share your phone number?"
                confirmLabel="Share my number"
                onConfirm={() => {
                    form.setValue("contactSharing", "share_phone", { shouldDirty: true });
                    setConfirmShare(false);
                }}
            >
                <p>
                    The person who raised the request will see {phone?.masked ?? "your number"} once a
                    blood bank confirms you for it. They&apos;ll see it only for that request, until
                    it&apos;s fulfilled or cancelled.
                </p>
            </ConfirmDialog>
        </Form>
    );
}

/** Sharing needs a verified number (spec §2.3), so it's off until there is one. */
function ShareOption({ verified }: { verified: boolean }) {
    return (
        <div className="flex flex-col">
            <fieldset disabled={!verified} className="flex flex-1 flex-col">
                <OptionCard
                    value="share_phone"
                    title="Share my phone number"
                    description="For that request only, the requester sees your verified number."
                    className="flex-1"
                />
            </fieldset>
            {!verified && (
                <p className="mt-2 px-1 text-sm text-muted-foreground">
                    Needs a verified phone number.{" "}
                    <Link href="/profile#my-details" className="text-primary underline underline-offset-2">
                        Add one on your profile
                    </Link>
                </p>
            )}
        </div>
    );
}

/** A plain summary; it changes no settings. */
function WhoSeesWhat() {
    return (
        <Section title="What others can see" description="Your profile is private. This is all anyone else gets.">
            <ul className="grid gap-3 md:grid-cols-3">
                {VISIBILITY_SUMMARY.map(({ icon: Icon, who, what }) => (
                    <li key={who} className="rounded-xl bg-muted/70 p-4">
                        <Icon className="size-5 text-primary" strokeWidth={1.75} aria-hidden="true" />
                        <p className="mt-3 text-[15px] font-medium">{who}</p>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{what}</p>
                    </li>
                ))}
            </ul>
        </Section>
    );
}

function DownloadMyData() {
    return (
        <Section
            title="Download my data"
            description="A ZIP with your profile, donations, requests and notifications as JSON and CSV. It won't include other people's details. You can download it from here for 7 days, and request one a day."
            action={
                <Button variant="outline" disabled>
                    <Download aria-hidden="true" />
                    Request download
                </Button>
            }
        >
            <NotConnected description="Downloads are prepared by the Haema API, which isn't connected yet." />
        </Section>
    );
}
