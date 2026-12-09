"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import {
    DEFAULT_STAFF_NOTIFICATION_SETTINGS,
    SAFETY_CRITICAL_ALERTS,
    STAFF_ALERT_CLASSES,
    WEEKDAYS,
    staffNotificationSettingsSchema,
    type StaffAlertClass,
    type StaffNotificationSettings,
} from "@haema/shared";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { STAFF_ALERT_COPY, WEEKDAY_LABELS } from "@/data/staff";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { useSaveStaffNotifications, useStaffNotifications } from "@/lib/queries/admin";
import { cn } from "@/lib/utils";
import { SaveBar } from "./save-bar";
import { Section, SettingRow } from "./section";
import { Segmented } from "./segmented";
import { SettingsSkeleton } from "./settings-skeleton";

const isSafetyCritical = (alert: StaffAlertClass) => (SAFETY_CRITICAL_ALERTS as readonly string[]).includes(alert);

/** Staff settings → Notifications (staff spec §2): alert classes, channels, quiet hours, digest. */
export function StaffNotificationsForm() {
    const query = useStaffNotifications();
    if (query.isPending) return <SettingsSkeleton />;
    return (
        <>
            {query.isError && (
                <QueryProblem
                    error={query.error}
                    onRetry={() => void query.refetch()}
                    notConnected="Your alert choices will load and save here once the Haema API is connected."
                />
            )}
            <StaffNotifications initial={query.data ?? DEFAULT_STAFF_NOTIFICATION_SETTINGS} locked={!query.isSuccess} />
        </>
    );
}

function StaffNotifications({ initial, locked }: { initial: StaffNotificationSettings; locked: boolean }) {
    const save = useSaveStaffNotifications();
    const form = useForm<StaffNotificationSettings>({
        resolver: zodResolver(staffNotificationSettingsSchema),
        defaultValues: initial,
    });
    const { isDirty } = form.formState;
    const quietHoursOn = useWatch({ control: form.control, name: "quietHours.enabled" });
    const digestMode = useWatch({ control: form.control, name: "digest.mode" });
    useUnsavedChangesWarning(isDirty);

    function onSubmit(values: StaffNotificationSettings) {
        save.mutate(values, {
            onSuccess: (saved) => {
                form.reset(saved);
                toast.success("Notification settings saved");
            },
            onError: () => toast.error("We couldn't save your settings. Try again."),
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <fieldset disabled={locked} className="min-w-0 space-y-6">
                    <Section
                        title="Alerts"
                        description="Shown in the app while you're signed in. Critical requests and critical stock always reach you, so patients aren't missed."
                    >
                        <div className="-my-4 divide-y">
                            {STAFF_ALERT_CLASSES.map((alert) => {
                                const fixed = isSafetyCritical(alert);
                                return (
                                    <FormField
                                        key={alert}
                                        control={form.control}
                                        name={`inApp.${alert}`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <SettingRow
                                                    label={
                                                        <span className="inline-flex items-center gap-2">
                                                            {STAFF_ALERT_COPY[alert].label}
                                                            {fixed && (
                                                                <Badge variant="secondary" className="gap-1">
                                                                    <Lock className="size-3" aria-hidden="true" /> Always on
                                                                </Badge>
                                                            )}
                                                        </span>
                                                    }
                                                    description={STAFF_ALERT_COPY[alert].description}
                                                    htmlFor={`alert-${alert}`}
                                                >
                                                    <FormControl>
                                                        <Switch
                                                            id={`alert-${alert}`}
                                                            checked={fixed || field.value}
                                                            disabled={fixed}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </FormControl>
                                                </SettingRow>
                                            </FormItem>
                                        )}
                                    />
                                );
                            })}
                        </div>
                    </Section>

                    <Section title="How alerts reach you">
                        <ul className="divide-y">
                            <ChannelRow name="In-app" detail="A pop-up and your inbox while Haema is open">
                                <Badge variant="secondary">Always on</Badge>
                            </ChannelRow>
                            <ChannelRow name="Email and SMS" detail="Waiting for an email and SMS provider">
                                <Badge variant="outline">Not available yet</Badge>
                            </ChannelRow>
                        </ul>
                    </Section>

                    <Section
                        title="Quiet hours"
                        description="Ordinary alerts wait in your inbox during these hours. Critical ones still pop up."
                    >
                        <FormField
                            control={form.control}
                            name="quietHours.enabled"
                            render={({ field }) => (
                                <FormItem className="-my-4">
                                    <SettingRow label="Use quiet hours" htmlFor="quiet-hours">
                                        <FormControl>
                                            <Switch id="quiet-hours" checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                    </SettingRow>
                                </FormItem>
                            )}
                        />
                        {quietHoursOn && (
                            <div className="mt-5 space-y-5">
                                <div className="flex flex-wrap gap-4">
                                    <TimeField form={form} name="quietHours.from" label="From" />
                                    <TimeField form={form} name="quietHours.to" label="To" />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="quietHours.days"
                                    render={({ field }) => (
                                        <FormItem>
                                            <p id="quiet-days" className="text-sm font-medium">Days</p>
                                            <div role="group" aria-labelledby="quiet-days" className="flex flex-wrap gap-2">
                                                {WEEKDAYS.map((day) => {
                                                    const on = field.value.includes(day);
                                                    return (
                                                        <button
                                                            key={day}
                                                            type="button"
                                                            aria-pressed={on}
                                                            onClick={() =>
                                                                field.onChange(
                                                                    on
                                                                        ? field.value.filter((d) => d !== day)
                                                                        : WEEKDAYS.filter((d) => d === day || field.value.includes(d)),
                                                                )
                                                            }
                                                            className={cn(
                                                                "h-9 min-w-12 cursor-pointer rounded-full border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed",
                                                                on ? "border-primary bg-primary/10 text-primary" : "text-foreground/70 hover:bg-accent",
                                                            )}
                                                        >
                                                            {WEEKDAY_LABELS[day]}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                        )}
                    </Section>

                    <Section
                        title="Summary"
                        description="Get ordinary alerts as they happen, or gathered into one summary a day."
                        footer={
                            <SaveBar dirty={isDirty} saving={save.isPending} disabled={locked} onDiscard={() => form.reset(initial)} />
                        }
                    >
                        <FormField
                            control={form.control}
                            name="digest.mode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Segmented
                                            label="Summary"
                                            value={field.value}
                                            onChange={field.onChange}
                                            options={[
                                                { value: "instant", label: "As they happen" },
                                                { value: "daily", label: "Once a day" },
                                            ]}
                                            disabled={locked}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        {digestMode === "daily" && (
                            <div className="mt-5">
                                <TimeField form={form} name="digest.time" label="Send at" />
                            </div>
                        )}
                    </Section>
                </fieldset>
            </form>
        </Form>
    );
}

function TimeField({
    form,
    name,
    label,
}: {
    form: ReturnType<typeof useForm<StaffNotificationSettings>>;
    name: "quietHours.from" | "quietHours.to" | "digest.time";
    label: string;
}) {
    return (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="w-40">
                    <label htmlFor={name} className="text-sm font-medium">{label}</label>
                    <FormControl>
                        <Input id={name} type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}

function ChannelRow({ name, detail, children }: { name: string; detail: string; children: React.ReactNode }) {
    return (
        <li className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div>
                <p className="text-[15px] font-medium">{name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{detail}</p>
            </div>
            {children}
        </li>
    );
}
