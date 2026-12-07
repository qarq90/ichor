"use client";

import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
    ALERT_RADII_KM,
    ALERT_TYPES,
    WEEKDAYS,
    notificationSettingsSchema,
    type NotificationSettings,
} from "@haema/shared";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { SettingsSkeleton } from "./settings-skeleton";
import { Switch } from "@/components/ui/switch";
import {
    ALERT_TYPE_COPY,
    DEFAULT_NOTIFICATION_SETTINGS,
    WEEKDAY_LABELS,
} from "@/data/notifications";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import { useNotificationSettings, useSaveNotificationSettings } from "@/lib/queries/settings";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";
import { SaveBar } from "./save-bar";
import { Section, SettingRow } from "./section";
import { Segmented } from "./segmented";

type GuardedAlert = "critical_requests" | "my_request_updates";

/** Turning these off asks first (spec §3.1). */
const OFF_WARNINGS: Record<GuardedAlert, { title: string; body: string; confirm: string }> = {
    critical_requests: {
        title: "Stop alerts for critical requests near you?",
        body: "These go out when a patient near you urgently needs your blood group. If you turn them off, you won't hear about them, even when you're available. You can turn them back on at any time.",
        confirm: "Turn off critical alerts",
    },
    my_request_updates: {
        title: "Stop updates on your blood requests?",
        body: "You won't be told when a request is approved, when donors respond or when the blood is ready. Check the request page for updates instead.",
        confirm: "Turn off request updates",
    },
};

const RADIUS_OPTIONS = ALERT_RADII_KM.map((km) => ({ value: String(km), label: `${km} km` }));

/** Settings → Notifications: alert types, channels, radius and quiet hours. */
export function NotificationSettingsForm() {
    const query = useNotificationSettings();
    if (query.isPending) return <SettingsSkeleton />;

    return (
        <>
            {query.isError && (
                <QueryProblem
                    error={query.error}
                    onRetry={() => void query.refetch()}
                    notConnected="Your alert choices will load and save here once the Haema API is connected. Until then the controls are locked and show the defaults every account starts with."
                />
            )}
            <NotificationsForm
                initial={query.data ?? DEFAULT_NOTIFICATION_SETTINGS}
                locked={!query.isSuccess}
            />
        </>
    );
}

function NotificationsForm({ initial, locked }: { initial: NotificationSettings; locked: boolean }) {
    const save = useSaveNotificationSettings();
    const form = useForm<NotificationSettings>({
        resolver: zodResolver(notificationSettingsSchema),
        defaultValues: initial,
    });
    const { isDirty } = form.formState;
    const quietHoursOn = useWatch({ control: form.control, name: "quietHours.enabled" });
    const [confirming, setConfirming] = useState<GuardedAlert | null>(null);
    useUnsavedChangesWarning(isDirty);

    function onSubmit(values: NotificationSettings) {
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
                {/* A disabled fieldset locks every control while the API isn't connected. */}
                <fieldset disabled={locked} className="min-w-0 space-y-6">
                    <Section
                        title="Alerts"
                        description="Choose what Haema tells you about. When you're not available to donate, you get no request alerts at all."
                    >
                        <div className="-my-4 divide-y">
                            {ALERT_TYPES.map((type) => (
                                <FormField
                                    key={type}
                                    control={form.control}
                                    name={`alerts.${type}`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <SettingRow
                                                label={ALERT_TYPE_COPY[type].label}
                                                description={ALERT_TYPE_COPY[type].description}
                                                htmlFor={`alert-${type}`}
                                            >
                                                <FormControl>
                                                    <Switch
                                                        id={`alert-${type}`}
                                                        checked={field.value}
                                                        onCheckedChange={(on) => {
                                                            if (!on && type in OFF_WARNINGS) {
                                                                setConfirming(type as GuardedAlert);
                                                            } else {
                                                                field.onChange(on);
                                                            }
                                                        }}
                                                    />
                                                </FormControl>
                                            </SettingRow>
                                        </FormItem>
                                    )}
                                />
                            ))}
                        </div>
                    </Section>

                    <Section title="How alerts reach you">
                        <ul className="divide-y">
                            <ChannelRow name="In-app" detail="Your inbox, and a pop-up while Haema is open">
                                <Badge variant="secondary">Always on</Badge>
                            </ChannelRow>
                            <ChannelRow name="Push notifications" detail="Turned on in the Haema mobile app">
                                <Badge variant="outline">Mobile app</Badge>
                            </ChannelRow>
                            <ChannelRow name="Email and SMS" detail="Planned for later">
                                <Badge variant="outline">Not available yet</Badge>
                            </ChannelRow>
                        </ul>
                    </Section>

                    <Section
                        title="Alert distance"
                        description="Measured from your area, not your exact address. It applies to request alerts only, not to the requests list."
                    >
                        <FormField
                            control={form.control}
                            name="radiusKm"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Segmented
                                            label="Alert distance"
                                            value={String(field.value)}
                                            onChange={(km) => field.onChange(Number(km))}
                                            options={RADIUS_OPTIONS}
                                            disabled={locked}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </Section>

                    <Section
                        title="Quiet hours"
                        description="Other alerts go quietly to your inbox during these hours, and push notifications wait until they end."
                        footer={
                            <SaveBar
                                dirty={isDirty}
                                saving={save.isPending}
                                disabled={locked}
                                onDiscard={() => form.reset(initial)}
                            />
                        }
                    >
                        <FormField
                            control={form.control}
                            name="quietHours.enabled"
                            render={({ field }) => (
                                <FormItem className="-my-4">
                                    <SettingRow label="Use quiet hours" htmlFor="quiet-hours">
                                        <FormControl>
                                            <Switch
                                                id="quiet-hours"
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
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
                                            <p id="quiet-days" className="text-sm font-medium">
                                                Days
                                            </p>
                                            <div
                                                role="group"
                                                aria-labelledby="quiet-days"
                                                className="flex flex-wrap gap-2"
                                            >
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
                                                                        : WEEKDAYS.filter(
                                                                              (d) => d === day || field.value.includes(d),
                                                                          ),
                                                                )
                                                            }
                                                            className={cn(
                                                                "h-9 min-w-12 cursor-pointer rounded-full border px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed",
                                                                on
                                                                    ? "border-primary bg-primary/10 text-primary"
                                                                    : "text-foreground/70 hover:bg-accent",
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
                        <p className="mt-5 text-sm leading-6 text-muted-foreground">
                            Quiet hours never hold back{" "}
                            <a href="#alert-critical_requests" className="text-primary underline underline-offset-2">
                                critical requests near you
                            </a>
                            . They follow their own setting above.
                        </p>
                    </Section>
                </fieldset>
            </form>

            {confirming && (
                <ConfirmDialog
                    open
                    onOpenChange={(open) => !open && setConfirming(null)}
                    title={OFF_WARNINGS[confirming].title}
                    confirmLabel={OFF_WARNINGS[confirming].confirm}
                    destructive
                    onConfirm={() => {
                        form.setValue(`alerts.${confirming}`, false, { shouldDirty: true });
                        setConfirming(null);
                    }}
                >
                    <p>{OFF_WARNINGS[confirming].body}</p>
                </ConfirmDialog>
            )}
        </Form>
    );
}

function TimeField({
    form,
    name,
    label,
}: {
    form: ReturnType<typeof useForm<NotificationSettings>>;
    name: "quietHours.from" | "quietHours.to";
    label: string;
}) {
    return (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem className="w-40">
                    <label htmlFor={name} className="text-sm font-medium">
                        {label}
                    </label>
                    <FormControl>
                        <Input id={name} type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}

function ChannelRow({
    name,
    detail,
    children,
}: {
    name: string;
    detail: string;
    children: ReactNode;
}) {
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
