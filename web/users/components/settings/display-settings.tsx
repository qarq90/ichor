"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { displaySettingsSchema, type DisplaySettings } from "@haema/shared";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { RadioGroup } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DATE_FORMAT_OPTIONS,
    TEXT_SIZE_OPTIONS,
    THEME_OPTIONS,
    TIME_FORMAT_OPTIONS,
} from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import {
    applyDisplaySettings,
    readDisplaySettings,
    saveDisplaySettings,
} from "@/lib/display-preferences";
import { formatDate, formatTime } from "@/lib/format";
import { OptionCard } from "./option-card";
import { SaveBar } from "./save-bar";
import { Section } from "./section";
import { Segmented } from "./segmented";
import { ThemePreview } from "./theme-preview";

const SAVED_NOTE = "Saved on this device. Syncing to your account comes with the Haema API.";

/** Settings → Display (spec §3.3). Changes preview at once and stick on Save changes. */
export function DisplaySettingsForm() {
    const saved = useDisplaySettings();
    // The saved settings live in this browser, so they're unknown until hydration.
    if (!saved) return <DisplaySkeleton />;
    return <DisplayForm saved={saved} />;
}

function DisplayForm({ saved }: { saved: DisplaySettings }) {
    const form = useForm<DisplaySettings>({
        resolver: zodResolver(displaySettingsSchema),
        defaultValues: saved,
    });
    const { isDirty } = form.formState;
    const values = useWatch({ control: form.control }) as DisplaySettings;
    const [now] = useState(() => new Date());
    useUnsavedChangesWarning(isDirty);

    // The sidebar toggle (or another tab) changed the saved value: take it, keeping edits.
    useEffect(() => {
        form.reset(saved, { keepDirtyValues: true });
    }, [form, saved]);

    // Preview the choices as they change.
    useEffect(() => {
        applyDisplaySettings(values);
    }, [values]);

    // Leaving without saving puts the saved look back.
    useEffect(() => () => applyDisplaySettings(readDisplaySettings()), []);

    function onSubmit(next: DisplaySettings) {
        saveDisplaySettings(next);
        form.reset(next);
        toast.success("Display settings saved");
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
                <Section
                    title="Appearance"
                    description="Changes show straight away, so you can try them before saving."
                    footer={
                        <SaveBar dirty={isDirty} onDiscard={() => form.reset(saved)} note={SAVED_NOTE} />
                    }
                >
                    <div className="space-y-8">
                        <FormField
                            control={form.control}
                            name="theme"
                            render={({ field }) => (
                                <FormItem>
                                    <FieldHeading
                                        title="Theme"
                                        description="The sidebar's light and dark switch uses the same setting."
                                    />
                                    <FormControl>
                                        <RadioGroup
                                            aria-label="Theme"
                                            value={field.value}
                                            onValueChange={field.onChange}
                                            className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-4"
                                        >
                                            {THEME_OPTIONS.map((option) => (
                                                <OptionCard
                                                    key={option.value}
                                                    value={option.value}
                                                    title={option.label}
                                                    description={option.description}
                                                    preview={<ThemePreview theme={option.value} />}
                                                />
                                            ))}
                                        </RadioGroup>
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="textSize"
                            render={({ field }) => (
                                <FormItem>
                                    <FieldHeading
                                        title="Text size"
                                        description="Makes the page content larger. The sidebar stays the same."
                                    />
                                    <FormControl>
                                        <Segmented
                                            label="Text size"
                                            value={field.value}
                                            onChange={field.onChange}
                                            options={TEXT_SIZE_OPTIONS}
                                            className="mt-3"
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <div className="grid gap-8 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="dateFormat"
                                render={({ field }) => (
                                    <FormItem>
                                        <FieldHeading title="Date format" />
                                        <FormControl>
                                            <RadioGroup
                                                aria-label="Date format"
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                className="mt-3 gap-2"
                                            >
                                                {DATE_FORMAT_OPTIONS.map((option) => (
                                                    <OptionCard
                                                        key={option.value}
                                                        value={option.value}
                                                        title={formatDate(now, option.value)}
                                                        description={option.label}
                                                    />
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="timeFormat"
                                render={({ field }) => (
                                    <FormItem>
                                        <FieldHeading title="Time format" />
                                        <FormControl>
                                            <RadioGroup
                                                aria-label="Time format"
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                className="mt-3 gap-2"
                                            >
                                                {TIME_FORMAT_OPTIONS.map((option) => (
                                                    <OptionCard
                                                        key={option.value}
                                                        value={option.value}
                                                        title={formatTime(now, option.value)}
                                                        description={option.label}
                                                    />
                                                ))}
                                            </RadioGroup>
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Times are shown in India Standard Time.
                        </p>
                    </div>
                </Section>
            </form>
        </Form>
    );
}

function FieldHeading({ title, description }: { title: string; description?: string }) {
    return (
        <div>
            <p className="text-[15px] font-medium">{title}</p>
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
    );
}

function DisplaySkeleton() {
    return (
        <Section title="Appearance" description="Changes show straight away, so you can try them before saving.">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-hidden="true">
                {THEME_OPTIONS.map((option) => (
                    <Skeleton key={option.value} className="h-40 rounded-2xl" />
                ))}
            </div>
            <Skeleton className="mt-8 h-11 w-72 rounded-full" />
        </Section>
    );
}
