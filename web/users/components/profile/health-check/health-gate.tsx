"use client";

import { useState, type ReactNode } from "react";
import { HEALTH_QUESTIONNAIRE_VERSION } from "@haema/shared";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Skeleton } from "@/components/ui/skeleton";
import { useHealthCheck } from "@/lib/queries/health";
import { HealthQuestionnaire } from "./health-questionnaire";
import { HealthResultCard, HealthSummary } from "./health-result";

/**
 * The health check comes first on the profile: until it's answered, `children` (My details
 * and eligibility) stay hidden. Afterwards it folds into a one-line summary above them.
 */
export function HealthGate({ children }: { children: ReactNode }) {
    const check = useHealthCheck();
    const [view, setView] = useState<"summary" | "result" | "retake">("summary");

    if (check.isPending) {
        return <Skeleton className="h-72 w-full rounded-3xl" aria-label="Loading your health check" />;
    }

    if (check.isError) {
        // Without the API there's nothing to save to, so don't hold the details back.
        return (
            <>
                <QueryProblem
                    error={check.error}
                    onRetry={() => void check.refetch()}
                    notConnected="The health check will appear here once Haema's service is connected."
                />
                {children}
            </>
        );
    }

    const saved = check.data;
    const current = saved && saved.version === HEALTH_QUESTIONNAIRE_VERSION ? saved : null;

    if (!current || view === "retake") {
        return (
            <HealthQuestionnaire
                // A new set of questions starts fresh; a retake starts from the last answers.
                initialAnswers={current?.answers}
                showIntro={!current}
                onCancel={current ? () => setView("summary") : undefined}
                onDone={() => setView("result")}
            />
        );
    }

    return (
        <>
            {view === "result" ? (
                <HealthResultCard
                    check={current}
                    onRetake={() => setView("retake")}
                    onContinue={() => {
                        setView("summary");
                        requestAnimationFrame(() =>
                            document.getElementById("my-details")?.scrollIntoView({ behavior: "smooth", block: "start" }),
                        );
                    }}
                />
            ) : (
                <HealthSummary check={current} onOpen={() => setView("result")} onRetake={() => setView("retake")} />
            )}
            {children}
        </>
    );
}
