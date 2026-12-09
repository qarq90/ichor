import { z } from "zod";
import { HEALTH_QUESTIONNAIRE_VERSION } from "../constants/health-questionnaire";
import { visibleQuestions } from "../domain/health-check";

/**
 * PUT /me/health-questionnaire. Every question the person is shown must be answered with
 * options that exist; "None of these" can't be ticked alongside anything else.
 */
export const healthAnswersSchema = z
    .object({
        version: z.literal(HEALTH_QUESTIONNAIRE_VERSION),
        answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
    })
    .superRefine(({ answers }, ctx) => {
        for (const q of visibleQuestions(answers)) {
            const answer = answers[q.id];
            const picked = Array.isArray(answer) ? answer : answer ? [answer] : [];
            const issue = (message: string) => ctx.addIssue({ code: "custom", path: ["answers", q.id], message });

            if (picked.length === 0) issue("Answer this question");
            else if (q.type === "single" && (Array.isArray(answer) || picked.length !== 1)) issue("Choose one answer");
            else if (picked.some((id) => !q.options.some((o) => o.id === id))) issue("Choose one of the answers given");
            else if (
                picked.length > 1 &&
                picked.some((id) => q.options.find((o) => o.id === id)?.exclusive)
            ) {
                issue("\"None of these\" can't be ticked with other answers");
            }
        }
    });

export type HealthAnswersInput = z.infer<typeof healthAnswersSchema>;
