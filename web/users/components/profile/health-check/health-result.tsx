"use client";

import { ArrowDown, CircleCheck, Clock, Info, RotateCcw, ShieldAlert } from "lucide-react";
import type { HealthOutcome } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { HealthCheck } from "@/types/health";

/** A YYYY-MM-DD day in India as a Date, so it formats as that same day. */
function day(iso: string) {
    return new Date(`${iso}T12:00:00+05:30`);
}

function useDay() {
    const { dateFormat } = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    return (iso: string) => formatDate(day(iso), dateFormat);
}

const LOOK: Record<HealthOutcome, { icon: typeof Clock; ring: string }> = {
    ok: { icon: CircleCheck, ring: "bg-foreground text-background" },
    wait: { icon: Clock, ring: "bg-primary/10 text-primary" },
    cannot_donate: { icon: ShieldAlert, ring: "bg-primary text-primary-foreground" },
};

function headline(check: HealthCheck, fmt: (iso: string) => string) {
    const { result } = check;
    if (result.outcome === "ok") return "You're good to donate";
    if (result.outcome === "wait") return `You can donate from ${fmt(result.canDonateFrom!)}`;
    return "Donating isn't right for you for now";
}

/** The full result, right after answering (or when they open it from the summary). */
export function HealthResultCard({
    check,
    onContinue,
    onRetake,
}: {
    check: HealthCheck;
    onContinue: () => void;
    onRetake: () => void;
}) {
    const fmt = useDay();
    const { result } = check;
    const { icon: Icon, ring } = LOOK[result.outcome];

    return (
        <section
            aria-labelledby="health-result"
            className="rounded-3xl border bg-card px-6 py-8 text-card-foreground motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 sm:px-9 sm:py-10"
        >
            <span className={cn("flex size-14 items-center justify-center rounded-full", ring)}>
                <Icon className="size-7" aria-hidden="true" />
            </span>
            <h2 id="health-result" className="mt-5 text-3xl font-semibold tracking-tight">
                {headline(check, fmt)}
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-7 text-muted-foreground">
                {result.outcome === "ok" &&
                    "Nothing in your answers stops you giving blood. Bring an ID, and eat before you go."}
                {result.outcome === "wait" &&
                    "Some answers mean a short wait. Here's why, and when each one ends."}
                {result.outcome === "cannot_donate" &&
                    "Some answers mean donating could harm you or the patient. A doctor can tell you more."}
            </p>

            {result.findings.length > 0 && (
                <ul className="mt-7 max-w-2xl divide-y rounded-2xl border">
                    {result.findings.map((f) => (
                        <li key={`${f.questionId}-${f.optionId}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                            <span className="text-[15px]">{f.reason}</span>
                            <span
                                className={cn(
                                    "rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums",
                                    f.until ? "bg-primary/10 text-primary" : "bg-foreground text-background",
                                )}
                            >
                                {f.until ? `Until ${fmt(f.until)}` : "Not able to donate"}
                            </span>
                        </li>
                    ))}
                </ul>
            )}

            {result.notes.length > 0 && (
                <div className="mt-6 max-w-2xl">
                    <p className="text-sm font-medium">Before you donate</p>
                    <ul className="mt-2 space-y-2">
                        {result.notes.map((n) => (
                            <li key={n.questionId} className="flex gap-2.5 text-sm leading-6 text-muted-foreground">
                                <Info className="mt-1 size-4 shrink-0" aria-hidden="true" />
                                {n.reason}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <p className="mt-7 max-w-2xl text-xs leading-5 text-muted-foreground">
                A guide, not medical advice. The blood bank checks again before every donation. Answered{" "}
                {fmt(check.answeredOn)}.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
                <Button size="lg" onClick={onContinue}>
                    Continue to My details
                    <ArrowDown aria-hidden="true" />
                </Button>
                <Button size="lg" variant="outline" onClick={onRetake}>
                    <RotateCcw aria-hidden="true" />
                    Change answers
                </Button>
            </div>
        </section>
    );
}

/** The folded result above My details, once it has been seen. */
export function HealthSummary({
    check,
    onOpen,
    onRetake,
}: {
    check: HealthCheck;
    onOpen: () => void;
    onRetake: () => void;
}) {
    const fmt = useDay();
    const { icon: Icon, ring } = LOOK[check.result.outcome];
    return (
        <section
            aria-label="Health check"
            className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl border bg-card px-5 py-4 text-card-foreground sm:px-6"
        >
            <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", ring)}>
                <Icon className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Health check · answered {fmt(check.answeredOn)}</p>
                <p className="truncate text-[15px] font-medium">{headline(check, fmt)}</p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={onOpen}>
                    See result
                </Button>
                <Button variant="ghost" size="sm" onClick={onRetake}>
                    <RotateCcw aria-hidden="true" />
                    Retake
                </Button>
            </div>
        </section>
    );
}
