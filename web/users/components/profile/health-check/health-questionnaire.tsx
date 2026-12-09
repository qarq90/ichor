"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, HeartPulse, LoaderCircle, ShieldCheck } from "lucide-react";
import {
    HEALTH_QUESTIONNAIRE_VERSION,
    HEALTH_SECTIONS,
    visibleQuestions,
    type HealthAnswers,
    type HealthQuestion,
} from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { HEALTH_SECTION_LABELS } from "@/data/health";
import { ApiNotConnectedError } from "@/lib/api/client";
import { useSaveHealthCheck } from "@/lib/queries/health";
import { cn } from "@/lib/utils";
import type { HealthCheck } from "@/types/health";

const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function picked(answers: HealthAnswers, q: HealthQuestion): string[] {
    const a = answers[q.id];
    return Array.isArray(a) ? a : a ? [a] : [];
}

/** Short labels (blood groups) sit in a tight grid of big tiles; sentences get wide rows. */
/** A whole option tile is the click target for its radio or checkbox. */
function optionClass(on: boolean, compact: boolean) {
    return cn(
        "relative flex cursor-pointer items-center gap-3 rounded-2xl border transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary/60 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
        compact ? "flex-col justify-center gap-2 px-2 pt-5 pb-4 text-center" : "px-3.5 py-3",
        on ? "border-primary bg-primary text-primary-foreground" : "hover:border-foreground/30 hover:bg-accent/50",
    );
}

/** The option's label, plus its keyboard letter in the corner. */
function OptionText({ label, letter, on, compact }: { label: string; letter: string; on: boolean; compact: boolean }) {
    return (
        <>
            <span className={cn(compact ? "text-lg font-semibold" : "flex-1 text-[15px]")}>{label}</span>
            <kbd
                aria-hidden="true"
                className={cn(
                    "rounded-md border px-1.5 font-sans text-[11px] tabular-nums",
                    compact && "absolute top-1.5 right-1.5",
                    on ? "border-primary-foreground/40 text-primary-foreground/80" : "text-muted-foreground",
                )}
            >
                {letter}
            </kbd>
        </>
    );
}

function isCompact(q: HealthQuestion) {
    return q.options.length > 6 && q.options.every((o) => o.label.length <= 14);
}

/**
 * The health check, one question at a time: pick with a click or a letter key, Enter for
 * next. Single-choice questions move on by themselves.
 */
export function HealthQuestionnaire({
    initialAnswers,
    showIntro,
    onCancel,
    onDone,
}: {
    initialAnswers?: HealthAnswers;
    /** First time: explain what this is before the first question. */
    showIntro: boolean;
    /** Retaking: lets them go back to their saved result. */
    onCancel?: () => void;
    onDone: (saved: HealthCheck) => void;
}) {
    const [started, setStarted] = useState(!showIntro);
    const [answers, setAnswers] = useState<HealthAnswers>(initialAnswers ?? {});
    const [index, setIndex] = useState(0);
    const save = useSaveHealthCheck();
    const headingRef = useRef<HTMLHeadingElement>(null);
    const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const questions = visibleQuestions(answers);
    const question = questions[Math.min(index, questions.length - 1)]!;
    const chosen = picked(answers, question);
    const isLast = index >= questions.length - 1;
    const canGoOn = chosen.length > 0;

    const pointerPick = useRef(false);

    useEffect(() => () => clearTimeout(advanceTimer.current), []);

    // Each new question gets focus, so screen readers read it and keys act on it.
    useEffect(() => {
        if (started) headingRef.current?.focus({ preventScroll: true });
    }, [index, started]);

    function submit() {
        // Keep only answers to questions that are still asked (e.g. after changing gender).
        const shown = new Set(visibleQuestions(answers).map((q) => q.id));
        const clean = Object.fromEntries(Object.entries(answers).filter(([id]) => shown.has(id)));
        save.mutate(
            { version: HEALTH_QUESTIONNAIRE_VERSION, answers: clean },
            {
                onSuccess: onDone,
                onError: (error) =>
                    toast.error(
                        error instanceof ApiNotConnectedError
                            ? "Your answers can't be saved until Haema's service is connected."
                            : "We couldn't save your answers. Try again.",
                    ),
            },
        );
    }

    function next() {
        clearTimeout(advanceTimer.current);
        if (!canGoOn) return;
        if (isLast) submit();
        else setIndex((i) => i + 1);
    }

    const back = () => {
        clearTimeout(advanceTimer.current);
        setIndex((i) => Math.max(0, i - 1));
    };

    function choose(optionId: string, advance = true) {
            const option = question.options.find((o) => o.id === optionId);
            if (!option) return;
            if (question.type === "single") {
                setAnswers((a) => ({ ...a, [question.id]: optionId }));
                // A one-answer question moves on by itself, unless it's the last one.
                if (advance && !isLast) {
                    clearTimeout(advanceTimer.current);
                    advanceTimer.current = setTimeout(() => setIndex((i) => i + 1), 260);
                }
                return;
            }
            setAnswers((a) => {
                const current = picked(a, question);
                if (option.exclusive) return { ...a, [question.id]: current.includes(optionId) ? [] : [optionId] };
                const others = current.filter((id) => !question.options.find((o) => o.id === id)?.exclusive);
                const toggled = others.includes(optionId)
                    ? others.filter((id) => id !== optionId)
                    : [...others, optionId];
                return { ...a, [question.id]: toggled };
            });
    }

    // Letter keys pick an option and Enter goes on, unless the person is typing somewhere.
    // An effect event always sees the current question, so the listener is added only once.
    const onKey = useEffectEvent((e: KeyboardEvent) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const target = e.target instanceof Element ? e.target : null;
        if (target?.closest("input, textarea, select, [contenteditable=true]")) return;
        const plainButton =
            target instanceof HTMLButtonElement && !["radio", "checkbox"].includes(target.getAttribute("role") ?? "");
        if (e.key === "Enter" && !plainButton) {
            e.preventDefault();
            next();
            return;
        }
        const i = KEYS.indexOf(e.key.toUpperCase());
        if (e.key.length === 1 && i >= 0 && i < question.options.length) {
            e.preventDefault();
            choose(question.options[i]!.id);
        }
    });

    useEffect(() => {
        if (!started) return;
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [started]);

    if (!started) {
        return <Intro count={questions.length} onStart={() => setStarted(true)} />;
    }

    const number = index + 1;
    const compact = isCompact(question);

    return (
        <section
            aria-labelledby="health-q"
            className="overflow-hidden rounded-3xl border bg-card text-card-foreground"
        >
            <header className="px-5 pt-5 sm:px-7 sm:pt-6">
                <div className="flex items-center justify-between gap-3 text-sm">
                    <p className="flex items-center gap-2 font-medium">
                        <HeartPulse className="size-4 text-primary" aria-hidden="true" />
                        Health check
                    </p>
                    <p className="text-muted-foreground tabular-nums" aria-live="polite">
                        Question {number} of {questions.length}
                    </p>
                </div>
                <SectionProgress questions={questions} answers={answers} current={question} />
            </header>

            <div
                key={question.id}
                className="px-5 pt-8 pb-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-3 motion-safe:duration-300 sm:px-7 sm:pt-10"
            >
                <p aria-hidden="true" className="text-sm font-medium text-primary tabular-nums">
                    {String(number).padStart(2, "0")}
                </p>
                <h2
                    id="health-q"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-1 max-w-2xl text-2xl font-semibold tracking-tight outline-none sm:text-[1.75rem] sm:leading-tight"
                >
                    {question.text}
                </h2>
                {question.help && (
                    <p className="mt-2 max-w-2xl text-[15px] leading-7 text-muted-foreground">{question.help}</p>
                )}
                {question.type === "multi" && (
                    <p className="mt-2 text-sm text-muted-foreground">Choose all that apply.</p>
                )}

                {question.type === "single" ? (
                    <RadioGroup
                        aria-labelledby="health-q"
                        value={chosen[0] ?? ""}
                        onValueChange={(v) => {
                            // Arrow keys also change the value; only a click moves on by itself.
                            choose(v, pointerPick.current);
                            pointerPick.current = false;
                        }}
                        className={cn("mt-7 grid gap-2.5", compact ? "grid-cols-3 sm:grid-cols-5" : "sm:grid-cols-2")}
                    >
                        {question.options.map((o, i) => {
                            const on = chosen.includes(o.id);
                            const id = `${question.id}-${o.id}`;
                            return (
                                <label
                                    key={o.id}
                                    htmlFor={id}
                                    onPointerDown={() => (pointerPick.current = true)}
                                    className={optionClass(on, compact)}
                                >
                                    <RadioGroupItem
                                        id={id}
                                        value={o.id}
                                        className={cn(
                                            "size-5",
                                            on && "border-primary-foreground [&_svg]:size-2.5 [&_svg]:fill-primary-foreground [&_svg]:text-primary-foreground",
                                        )}
                                    />
                                    <OptionText label={o.label} letter={KEYS[i]!} on={on} compact={compact} />
                                </label>
                            );
                        })}
                    </RadioGroup>
                ) : (
                    <div
                        role="group"
                        aria-labelledby="health-q"
                        className={cn("mt-7 grid gap-2.5", compact ? "grid-cols-3 sm:grid-cols-5" : "sm:grid-cols-2")}
                    >
                        {question.options.map((o, i) => {
                            const on = chosen.includes(o.id);
                            const id = `${question.id}-${o.id}`;
                            return (
                                <label key={o.id} htmlFor={id} className={optionClass(on, compact)}>
                                    <Checkbox
                                        id={id}
                                        checked={on}
                                        onCheckedChange={() => choose(o.id)}
                                        className={cn(
                                            "size-5 rounded-md",
                                            on &&
                                                "data-[state=checked]:border-primary-foreground data-[state=checked]:bg-primary-foreground data-[state=checked]:text-primary dark:data-[state=checked]:bg-primary-foreground",
                                        )}
                                    />
                                    <OptionText label={o.label} letter={KEYS[i]!} on={on} compact={compact} />
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            <footer className="flex items-center justify-between gap-3 border-t px-5 py-4 sm:px-7">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" onClick={back} disabled={index === 0}>
                        Back
                    </Button>
                    {onCancel && (
                        <Button variant="ghost" onClick={onCancel} className="text-muted-foreground">
                            Keep my last answers
                        </Button>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    <p className="hidden text-xs text-muted-foreground md:block">
                        Press{" "}
                        <kbd className="rounded border px-1 font-sans">
                            A
                        </kbd>
                        –
                        <kbd className="rounded border px-1 font-sans">
                            {KEYS[question.options.length - 1]}
                        </kbd>{" "}
                        to choose,{" "}
                        <kbd className="rounded border px-1 font-sans">Enter</kbd> for next
                    </p>
                    <Button onClick={next} disabled={!canGoOn || save.isPending}>
                        {save.isPending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                        {isLast ? "See my result" : "Next"}
                    </Button>
                </div>
            </footer>
        </section>
    );
}

/** Four segments, one per part, each filling as its questions are answered. */
function SectionProgress({
    questions,
    answers,
    current,
}: {
    questions: HealthQuestion[];
    answers: HealthAnswers;
    current: HealthQuestion;
}) {
    return (
        <ol className="mt-4 grid grid-cols-4 gap-1.5 sm:gap-2" aria-label="Progress">
            {HEALTH_SECTIONS.map((s) => {
                const inSection = questions.filter((q) => q.section === s);
                const done = inSection.filter((q) => picked(answers, q).length > 0).length;
                const active = current.section === s;
                return (
                    <li key={s} aria-current={active ? "step" : undefined}>
                        <span className="block h-1.5 overflow-hidden rounded-full bg-muted">
                            <span
                                className="block h-full rounded-full bg-primary transition-[width] duration-300"
                                style={{ width: `${inSection.length ? (done / inSection.length) * 100 : 0}%` }}
                            />
                        </span>
                        <span
                            className={cn(
                                "mt-2 block truncate text-xs",
                                active ? "font-medium text-foreground" : "text-muted-foreground",
                            )}
                        >
                            {HEALTH_SECTION_LABELS[s]}
                            <span className="sr-only">
                                , {done} of {inSection.length} answered
                            </span>
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

function Intro({ count, onStart }: { count: number; onStart: () => void }) {
    return (
        <section
            aria-labelledby="health-intro"
            className="relative overflow-hidden rounded-3xl border bg-card px-6 py-8 text-card-foreground sm:px-9 sm:py-10"
        >
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
                <HeartPulse className="size-4" aria-hidden="true" />
                Before your details
            </p>
            <h2 id="health-intro" className="mt-3 max-w-xl text-3xl font-semibold tracking-tight">
                A quick health check
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-7 text-muted-foreground">
                {count} short questions about you, your health and the last few weeks. It takes about two
                minutes and tells you whether you can donate now, or when.
            </p>
            <ol className="mt-7 grid max-w-2xl gap-2 sm:grid-cols-4">
                {HEALTH_SECTIONS.map((s, i) => (
                    <li key={s} className="flex items-center gap-2.5 rounded-2xl border bg-muted px-3 py-2.5 text-sm">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-background text-xs font-medium tabular-nums">
                            {i + 1}
                        </span>
                        {HEALTH_SECTION_LABELS[s]}
                    </li>
                ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
                <Button size="lg" onClick={onStart}>
                    Start the check
                    <ArrowRight aria-hidden="true" />
                </Button>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    Only you see your answers.
                </p>
            </div>
        </section>
    );
}
