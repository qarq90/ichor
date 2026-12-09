"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { CircleCheck, CircleX, Clock, HeartPulse } from "lucide-react";
import {
    checkEligibility,
    DONATION_INTERVAL_DAYS,
    DONOR_MAX_AGE,
    DONOR_MIN_AGE,
    GENDERS,
    MIN_WEIGHT_KG,
    PROFILE_MAX_AGE,
    PROFILE_MIN_AGE,
} from "@haema/shared";
import { DateField } from "@/components/forms/date-field";
import { Button } from "@/components/ui/button";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
    InputGroupText,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { GENDER_LABELS } from "@/data/profile";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { useMyProfile } from "@/lib/queries/profile";
import { cn } from "@/lib/utils";

type Gender = (typeof GENDERS)[number];

type Answers = {
    dateOfBirth: string | null;
    gender: Gender | null;
    weightKg: number | null;
    lastDonationDate: string | null;
};

const EMPTY: Answers = {
    dateOfBirth: null,
    gender: null,
    weightKg: null,
    lastDonationDate: null,
};

/** Today in India as YYYY-MM-DD, the day the rules are checked against. */
function indiaToday(): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
    }).format(new Date());
}

const noSubscribe = () => () => {};

/** Null while rendering on the server, so the page never shows a stale or mismatched day. */
function useToday(): string | null {
    return useSyncExternalStore(noSubscribe, indiaToday, () => null);
}

function utc(iso: string): number {
    const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
}

function daysBetween(from: string, to: string): number {
    return Math.round((utc(to) - utc(from)) / 86_400_000);
}

function addDays(iso: string, days: number): string {
    return new Date(utc(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

function yearsOld(dob: string, today: string): number {
    const [by = 0, bm = 0, bd = 0] = dob.split("-").map(Number);
    const [ty = 0, tm = 0, td = 0] = today.split("-").map(Number);
    return ty - by - (tm < bm || (tm === bm && td < bd) ? 1 : 0);
}

function shiftYears(iso: string, years: number): string {
    const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
    return new Date(Date.UTC(y + years, m - 1, d)).toISOString().slice(0, 10);
}

/**
 * "Can I donate?" (spec §2.2): four answers in, a live answer out, drawn as a timeline from
 * the last donation to the first day the person can give again. It runs the same
 * checkEligibility as the server, so it agrees with Profile. Nothing typed here is saved.
 */
export function EligibilityChecker() {
    const today = useToday();
    const { isLoaded, isSignedIn } = useAuth();
    const profile = useMyProfile({ enabled: !!isSignedIn });

    if (!today || !isLoaded || (isSignedIn && profile.isPending))
        return <CheckerSkeleton />;

    const saved = profile.data?.details ?? null;
    const suggested = profile.data?.suggested;
    const start: Answers = saved
        ? {
              dateOfBirth: saved.dateOfBirth,
              gender: saved.gender,
              weightKg: saved.weightKg,
              lastDonationDate: saved.lastDonationDate,
          }
        : { ...EMPTY, gender: suggested?.gender ?? null };

    return (
        <Checker
            key={saved ? "saved" : "blank"}
            today={today}
            start={start}
            prefilled={!!saved}
        />
    );
}

function Checker({
    today,
    start,
    prefilled,
}: {
    today: string;
    start: Answers;
    prefilled: boolean;
}) {
    const [answers, setAnswers] = useState<Answers>(start);
    const set = <K extends keyof Answers>(key: K, value: Answers[K]) =>
        setAnswers((a) => ({ ...a, [key]: value }));

    return (
        <div className="mt-10 space-y-6 lg:mt-14">
            <AnswersBar
                answers={answers}
                set={set}
                today={today}
                prefilled={prefilled}
            />
            <Result answers={answers} today={today} />
        </div>
    );
}

function AnswersBar({
    answers,
    set,
    today,
    prefilled,
}: {
    answers: Answers;
    set: <K extends keyof Answers>(key: K, value: Answers[K]) => void;
    today: string;
    prefilled: boolean;
}) {
    return (
        <section
            className="@container rounded-2xl py-5"
            aria-label="Your answers"
        >
            <div className="grid gap-4 @lg:grid-cols-2 @3xl:grid-cols-4">
                <Field label="Date of birth" htmlFor="elig-dob">
                    <DateField
                        id="elig-dob"
                        value={answers.dateOfBirth}
                        onChange={(v) => set("dateOfBirth", v)}
                        min={shiftYears(today, -(PROFILE_MAX_AGE + 1))}
                        max={shiftYears(today, -PROFILE_MIN_AGE)}
                        placeholder="Pick a date"
                    />
                </Field>
                <Field label="Gender" htmlFor="elig-gender">
                    <Select
                        value={answers.gender ?? ""}
                        onValueChange={(v) => set("gender", v as Gender)}
                    >
                        <SelectTrigger id="elig-gender" className="w-full">
                            <SelectValue placeholder="Choose" />
                        </SelectTrigger>
                        <SelectContent>
                            {GENDERS.map((g) => (
                                <SelectItem key={g} value={g}>
                                    {GENDER_LABELS[g]}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label="Weight" htmlFor="elig-weight">
                    <InputGroup>
                        <InputGroupInput
                            id="elig-weight"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            className="[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                            value={answers.weightKg ?? ""}
                            onChange={(e) => {
                                const n = e.target.valueAsNumber;
                                set(
                                    "weightKg",
                                    Number.isFinite(n) && n > 0 ? n : null,
                                );
                            }}
                        />
                        <InputGroupAddon align="inline-end">
                            <InputGroupText>kg</InputGroupText>
                        </InputGroupAddon>
                    </InputGroup>
                </Field>
                <Field label="Last whole-blood donation" htmlFor="elig-last">
                    <DateField
                        id="elig-last"
                        value={answers.lastDonationDate}
                        onChange={(v) => set("lastDonationDate", v)}
                        max={today}
                        placeholder="Never, or pick a date"
                        clearable
                    />
                </Field>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
                {prefilled
                    ? "Filled in from your profile. Changes here aren't saved."
                    : "Nothing you enter here is saved."}
            </p>
        </section>
    );
}

function Field({
    label,
    htmlFor,
    children,
}: {
    label: string;
    htmlFor: string;
    children: ReactNode;
}) {
    return (
        <div className="grid content-start gap-2">
            <Label htmlFor={htmlFor}>{label}</Label>
            {children}
        </div>
    );
}

type RuleState = "ok" | "wait" | "no" | "missing";

function Result({ answers, today }: { answers: Answers; today: string }) {
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    const show = (iso: string) =>
        formatDate(new Date(`${iso}T00:00:00`), display.dateFormat);
    const { dateOfBirth, gender, weightKg, lastDonationDate } = answers;
    const complete = !!dateOfBirth && !!gender && weightKg !== null;
    const result = complete
        ? checkEligibility(
              { dateOfBirth, gender, weightKg, lastDonationDate },
              today,
          )
        : null;

    const interval = gender ? DONATION_INTERVAL_DAYS[gender] : null;
    const gapEnds =
        lastDonationDate && interval
            ? addDays(lastDonationDate, interval)
            : null;
    const age = dateOfBirth ? yearsOld(dateOfBirth, today) : null;

    const ageState: RuleState =
        age === null
            ? "missing"
            : age < DONOR_MIN_AGE
              ? "wait"
              : age > DONOR_MAX_AGE
                ? "no"
                : "ok";
    const weightState: RuleState =
        weightKg === null ? "missing" : weightKg < MIN_WEIGHT_KG ? "no" : "ok";
    const gapState: RuleState = !interval
        ? "missing"
        : gapEnds && today < gapEnds
          ? "wait"
          : "ok";

    let headline: string;
    let sub: string;
    if (!result) {
        headline = "Fill in the four answers above";
        sub =
            "Your answer shows here as you type. Leave the last donation empty if you've never given.";
    } else if (result.eligible) {
        headline = "You can donate today";
        sub =
            "You meet the age, weight and gap rules. Check you're feeling well before you go.";
    } else if (result.nextEligibleDate) {
        headline = `You can donate from ${show(result.nextEligibleDate)}`;
        sub = `${daysBetween(today, result.nextEligibleDate)} days to go. ${result.reasons.join(" ")}`;
    } else {
        headline = "You can't donate at the moment";
        sub = result.reasons.join(" ");
    }

    return (
        <>
            <section
                className="rounded-2xl border bg-card px-5 py-8 sm:px-10 sm:py-10"
                aria-live="polite"
            >
                <p className="flex items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                    {result?.eligible && (
                        <CircleCheck
                            className="size-7 shrink-0 text-primary"
                            aria-hidden="true"
                        />
                    )}
                    {result && !result.eligible && result.nextEligibleDate && (
                        <Clock
                            className="size-7 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                    )}
                    {result && !result.eligible && !result.nextEligibleDate && (
                        <CircleX
                            className="size-7 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                    )}
                    {headline}
                </p>
                <p className="mt-2 max-w-3xl text-[15px] leading-7 text-muted-foreground">
                    {sub}
                </p>
                <Timeline
                    answers={answers}
                    today={today}
                    result={result}
                    gapEnds={gapEnds}
                    show={show}
                />

                <div className="mt-8 flex flex-col gap-6 border-t pt-8 md:flex-row md:items-end md:justify-between">
                    <ul className="space-y-3.5" aria-label="The rules">
                        <RuleRow
                            state={ageState}
                            title={age === null ? "Age" : `Age ${age}`}
                            note={
                                age === null
                                    ? "add your date of birth"
                                    : ageState === "wait"
                                      ? `you can start on your ${DONOR_MIN_AGE}th birthday`
                                      : ageState === "no"
                                        ? `over the limit of ${DONOR_MAX_AGE}`
                                        : `${DONOR_MIN_AGE} to ${DONOR_MAX_AGE} years`
                            }
                        />
                        <RuleRow
                            state={weightState}
                            title={
                                weightKg === null ? "Weight" : `${weightKg} kg`
                            }
                            note={
                                weightKg === null
                                    ? "add your weight"
                                    : `${MIN_WEIGHT_KG} kg or more`
                            }
                        />
                        <RuleRow
                            state={gapState}
                            title={
                                interval
                                    ? `${interval}-day gap`
                                    : "Gap between donations"
                            }
                            note={
                                !interval
                                    ? `${DONATION_INTERVAL_DAYS.male} days for men, ${DONATION_INTERVAL_DAYS.female} otherwise`
                                    : !lastDonationDate
                                      ? "no wait without a past donation"
                                      : gapState === "wait" && gapEnds
                                        ? `up on ${show(gapEnds)}`
                                        : "already passed"
                            }
                        />
                    </ul>
                    <Button
                        asChild
                        size="lg"
                        className="self-start md:self-auto"
                    >
                        <Link href="/profile">
                            <HeartPulse aria-hidden="true" />
                            Feeling well? Take the health check
                        </Link>
                    </Button>
                </div>
            </section>
        </>
    );
}

/**
 * The bar from the last donation (or today) to the first day they can give. Filled up to
 * today; a full bar means they can give now.
 */
function Timeline({
    answers,
    today,
    result,
    gapEnds,
    show,
}: {
    answers: Answers;
    today: string;
    result: ReturnType<typeof checkEligibility> | null;
    gapEnds: string | null;
    show: (iso: string) => string;
}) {
    const blocked = !!result && !result.eligible && !result.nextEligibleDate;
    const last = answers.lastDonationDate;

    let from: { label: string; date: string | null };
    let to: { label: string; date: string | null };
    let progress: number;

    if (!result || blocked) {
        from = { label: last ? "Last donation" : "Today", date: last ?? today };
        to = { label: "You can give", date: null };
        progress = 0;
    } else if (result.eligible) {
        from = { label: last ? "Last donation" : "Today", date: last ?? today };
        to = {
            label: gapEnds ? "Ready since" : "Ready",
            date: gapEnds ?? today,
        };
        progress = 1;
    } else {
        const end = result.nextEligibleDate!;
        const begin = last && last < today ? last : today;
        from = {
            label: begin === last ? "Last donation" : "Today",
            date: begin,
        };
        to = { label: "You can give", date: end };
        const total = daysBetween(begin, end);
        progress =
            total > 0 ? Math.min(1, daysBetween(begin, today) / total) : 0;
    }

    const showToday = !!result && !blocked && progress > 0 && progress < 1;
    const done =
        result && !blocked && from.date ? daysBetween(from.date, today) : null;
    const left =
        result && !result.eligible && result.nextEligibleDate
            ? daysBetween(today, result.nextEligibleDate)
            : null;

    return (
        <div
            className={cn("mt-10", blocked && "opacity-50")}
            aria-hidden={!result}
        >
            <div className="flex justify-between gap-4 text-sm">
                <span>
                    <span className="block text-muted-foreground">
                        {from.label}
                    </span>
                    <span className="font-medium">
                        {from.date ? show(from.date) : "—"}
                    </span>
                </span>
                <span className="text-right">
                    <span className="block text-muted-foreground">
                        {to.label}
                    </span>
                    <span className="font-medium">
                        {to.date ? show(to.date) : "—"}
                    </span>
                </span>
            </div>

            <div className="relative mt-4 h-3">
                <div className="absolute inset-0 rounded-full bg-muted" />
                <div
                    className="absolute inset-y-0 left-0 rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                    style={{ width: `${progress * 100}%` }}
                />
                <span className="absolute top-1/2 left-0 size-5 -translate-y-1/2 rounded-full border-4 border-card bg-primary" />
                <span
                    className={cn(
                        "absolute top-1/2 right-0 size-5 -translate-y-1/2 rounded-full border-4 border-card",
                        progress >= 1 ? "bg-primary" : "bg-muted-foreground/40",
                    )}
                />
                {showToday && (
                    <span
                        className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[5px] border-primary bg-card"
                        style={{ left: `${progress * 100}%` }}
                    />
                )}
            </div>

            <div className="relative mt-3 h-5 text-sm text-muted-foreground">
                {showToday && (
                    <span
                        className="absolute -translate-x-1/2 font-medium text-foreground"
                        style={{
                            left: `clamp(2.5rem, ${progress * 100}%, calc(100% - 2.5rem))`,
                        }}
                    >
                        Today
                    </span>
                )}
            </div>
            {(done !== null || left !== null) && (
                <p className="mt-1 flex justify-between gap-4 text-sm text-muted-foreground">
                    <span>
                        {done !== null && done > 0 ? `${done} days done` : ""}
                    </span>
                    <span>{left !== null ? `${left} days to go` : ""}</span>
                </p>
            )}
        </div>
    );
}

function RuleRow({
    state,
    title,
    note,
}: {
    state: RuleState;
    title: string;
    note: string;
}) {
    const icon = {
        ok: (
            <CircleCheck
                className="size-5 shrink-0 text-primary"
                aria-label="Met"
            />
        ),
        wait: (
            <Clock
                className="size-5 shrink-0 text-muted-foreground"
                aria-label="Not yet"
            />
        ),
        no: (
            <CircleX
                className="size-5 shrink-0 text-foreground"
                aria-label="Not met"
            />
        ),
        missing: (
            <span
                className="size-5 shrink-0 rounded-full border-2 border-dashed border-muted-foreground/40"
                aria-label="Waiting for an answer"
            />
        ),
    }[state];

    return (
        <li className="flex items-center gap-3 text-[15px]">
            {icon}
            <span>
                <span className="font-medium">{title}</span>
                <span className="text-muted-foreground"> · {note}</span>
            </span>
        </li>
    );
}

function CheckerSkeleton() {
    return (
        <div className="mt-10 space-y-6 lg:mt-14">
            <Skeleton className="h-36 w-full rounded-2xl" />
            <Skeleton className="h-96 w-full rounded-2xl" />
        </div>
    );
}
