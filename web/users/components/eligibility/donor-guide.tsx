import Link from "next/link";
import {
    AFTER_TIPS,
    BEFORE_TIPS,
    DONOR_FACTS,
    WAIT_STEPS,
} from "@/data/eligibility";
import { cn } from "@/lib/utils";

/** Facts, tips and advice under the checker. Static, so it renders on the server. */
export function DonorGuide() {
    return (
        <div className="mt-16 space-y-16 lg:mt-16">
            <section aria-labelledby="guide-wait">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2
                            id="guide-wait"
                            className="text-2xl font-semibold tracking-tight sm:text-3xl"
                        >
                            When to wait
                        </h2>
                        <p className="mt-2 text-[15px] text-muted-foreground">
                            Common reasons to hold off that the four answers
                            above don&apos;t cover.
                        </p>
                    </div>
                    <Link
                        href="/profile"
                        className="text-sm text-primary underline-offset-2 hover:underline"
                    >
                        Take the full health check
                    </Link>
                </div>
                {/* A scale from the shortest wait to the longest, drawn on the page rather than in cards. */}
                <ol className="relative mt-10">
                    <span
                        className="absolute top-2 bottom-2 left-[5px] w-0.5 bg-border sm:left-[calc(11rem+5px)]"
                        aria-hidden="true"
                    />
                    {WAIT_STEPS.map((step, i) => (
                        <li
                            key={step.wait}
                            className="relative grid gap-3 pb-10 pl-8 last:pb-0 sm:grid-cols-[11rem_1fr] sm:gap-0 sm:pl-0"
                        >
                            <span
                                className={cn(
                                    "absolute top-1.5 left-0 size-3 rounded-full ring-4 ring-background sm:left-44",
                                    i === WAIT_STEPS.length - 1
                                        ? "bg-primary"
                                        : "bg-primary/60",
                                )}
                                aria-hidden="true"
                            />
                            <p className="text-lg leading-6 font-semibold text-primary sm:pr-6 sm:text-right">
                                {step.wait}
                            </p>
                            <ul className="grid gap-x-10 gap-y-4 sm:pl-10 md:grid-cols-2">
                                {step.reasons.map((reason) => (
                                    <li key={reason.title}>
                                        <p className="leading-6 font-medium">
                                            {reason.title}
                                        </p>
                                        <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                                            {reason.detail}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ol>
            </section>

            <section aria-labelledby="guide-facts">
                <h2
                    id="guide-facts"
                    className="text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                    Did you know
                </h2>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {DONOR_FACTS.map((fact) => (
                        <div
                            key={fact.figure}
                            className="flex flex-col rounded-2xl border bg-card p-6"
                        >
                            <p className="text-4xl font-semibold tracking-tight text-primary">
                                {fact.figure}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {fact.title}
                            </p>
                            <p className="mt-8 text-sm leading-6">
                                {fact.detail}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <section aria-labelledby="guide-tips">
                <h2
                    id="guide-tips"
                    className="text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                    Tips for the day
                </h2>
                <div className="mt-6 grid gap-4 lg:grid-cols-2">
                    <TipList title="Before you go" tips={BEFORE_TIPS} />
                    <TipList title="After you donate" tips={AFTER_TIPS} />
                </div>
            </section>

            <p className="text-sm text-muted-foreground">
                This is a guide based on India&apos;s NBTC rules, not medical
                advice. The blood bank checks again before you donate.
            </p>
        </div>
    );
}

function TipList({ title, tips }: { title: string; tips: string[] }) {
    return (
        <div className="rounded-2xl border bg-card px-6 py-6 sm:px-8">
            <h3 className="text-lg font-semibold">{title}</h3>
            <ol className="mt-5 space-y-4">
                {tips.map((tip, i) => (
                    <li key={tip} className="flex gap-4">
                        <span className="w-6 shrink-0 text-2xl leading-7 font-semibold text-primary tabular-nums">
                            {i + 1}
                        </span>
                        <span className="text-[15px] leading-7">{tip}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}
