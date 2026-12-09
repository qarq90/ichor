import {
    HEALTH_QUESTIONS,
    type HealthAnswers,
    type HealthQuestion,
} from "../constants/health-questionnaire";

export type HealthOutcome = "ok" | "wait" | "cannot_donate";

export type HealthFinding = {
    questionId: string;
    optionId: string;
    reason: string;
    /** For a wait: the first day they can donate, as YYYY-MM-DD (UTC). */
    until?: string;
};

export type HealthResult = {
    outcome: HealthOutcome;
    /** Why they can't donate (permanent) or have to wait, most serious first. */
    findings: HealthFinding[];
    /** Things to know that don't stop them donating. */
    notes: HealthFinding[];
    /** When every wait is over; only for "wait". */
    canDonateFrom?: string;
};

/** The questions this person is asked, given what they've answered so far. */
export function visibleQuestions(answers: HealthAnswers): HealthQuestion[] {
    return HEALTH_QUESTIONS.filter((q) => {
        if (!q.showIf) return true;
        const answer = answers[q.showIf.questionId];
        const picked = Array.isArray(answer) ? answer : answer ? [answer] : [];
        return picked.some((id) => q.showIf!.anyOf.includes(id));
    });
}

function addDays(isoDate: string, days: number): string {
    const d = new Date(`${isoDate}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

/**
 * Works out what the answers mean for donating, as of `answeredOn` (YYYY-MM-DD). Answers to
 * questions that aren't shown (e.g. pregnancy for men) are ignored.
 */
export function assessHealth(answers: HealthAnswers, answeredOn: string): HealthResult {
    const cannot: HealthFinding[] = [];
    const waits: (HealthFinding & { until: string })[] = [];
    const notes: HealthFinding[] = [];

    for (const q of visibleQuestions(answers)) {
        const answer = answers[q.id];
        const picked = Array.isArray(answer) ? answer : answer ? [answer] : [];
        for (const optionId of picked) {
            const effect = q.options.find((o) => o.id === optionId)?.effect;
            if (!effect) continue;
            const finding = { questionId: q.id, optionId, reason: effect.reason };
            if (effect.kind === "cannot_donate") cannot.push(finding);
            else if (effect.kind === "wait") waits.push({ ...finding, until: addDays(answeredOn, effect.days) });
            else notes.push(finding);
        }
    }

    if (cannot.length > 0) {
        // A permanent reason outranks any wait; the waits are still worth showing.
        return { outcome: "cannot_donate", findings: [...cannot, ...waits], notes };
    }
    if (waits.length > 0) {
        waits.sort((a, b) => b.until.localeCompare(a.until));
        return { outcome: "wait", findings: waits, notes, canDonateFrom: waits[0]!.until };
    }
    return { outcome: "ok", findings: [], notes };
}
