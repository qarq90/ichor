import { describe, expect, it } from "vitest";
import { HEALTH_QUESTIONNAIRE_VERSION, HEALTH_QUESTIONS, type HealthAnswers } from "../constants/health-questionnaire";
import { healthAnswersSchema } from "../schemas/health";
import { assessHealth, visibleQuestions } from "./health-check";

const TODAY = "2026-12-08";

/** Every shown question answered with no effect at all. */
const HEALTHY: HealthAnswers = {
    blood_group: "O+",
    gender: "male",
    age: "26_40",
    weight: "55_70",
    conditions: ["none"],
    blood_pressure: "normal",
    fever: "no",
    antibiotics: "no",
    surgery: "no",
    transfusion: "no",
    tattoo: "no",
    malaria: "never",
    vaccine: "no",
    alcohol: "no",
    meal: "recent",
    sleep: "enough",
    smoking: "no",
    travel: "no",
};

describe("visibleQuestions", () => {
    it("asks about pregnancy only when the answer to gender is female", () => {
        const ids = (a: HealthAnswers) => visibleQuestions(a).map((q) => q.id);
        expect(ids(HEALTHY)).not.toContain("pregnancy");
        expect(ids({ ...HEALTHY, gender: "female" })).toContain("pregnancy");
    });
});

describe("assessHealth", () => {
    it("is ok when nothing stands in the way", () => {
        expect(assessHealth(HEALTHY, TODAY)).toEqual({ outcome: "ok", findings: [], notes: [] });
    });

    it("waits until the longest wait is over", () => {
        const r = assessHealth({ ...HEALTHY, fever: "yes", tattoo: "yes" }, TODAY);
        expect(r.outcome).toBe("wait");
        expect(r.canDonateFrom).toBe("2027-12-08");
        expect(r.findings.map((f) => f.questionId)).toEqual(["tattoo", "fever"]);
        expect(r.findings[1]?.until).toBe("2026-12-22");
    });

    it("can't donate for a permanent reason, even with waits too", () => {
        const r = assessHealth({ ...HEALTHY, conditions: ["hepatitis"], fever: "yes" }, TODAY);
        expect(r.outcome).toBe("cannot_donate");
        expect(r.findings.map((f) => f.questionId)).toEqual(["conditions", "fever"]);
        expect(r.canDonateFrom).toBeUndefined();
    });

    it("lists every ticked condition", () => {
        const r = assessHealth({ ...HEALTHY, conditions: ["heart", "tb"] }, TODAY);
        expect(r.outcome).toBe("cannot_donate");
        expect(r.findings.map((f) => f.optionId)).toEqual(["heart", "tb"]);
    });

    it("keeps notes apart from reasons not to donate", () => {
        const r = assessHealth({ ...HEALTHY, smoking: "yes", meal: "longer" }, TODAY);
        expect(r.outcome).toBe("ok");
        expect(r.notes.map((n) => n.questionId)).toEqual(["meal", "smoking"]);
    });

    it("ignores answers to questions that weren't shown", () => {
        expect(assessHealth({ ...HEALTHY, pregnancy: "pregnant" }, TODAY).outcome).toBe("ok");
        expect(assessHealth({ ...HEALTHY, gender: "female", pregnancy: "pregnant" }, TODAY).outcome).toBe("wait");
    });

    it("counts age and weight limits as reasons not to donate", () => {
        expect(assessHealth({ ...HEALTHY, age: "under_18" }, TODAY).outcome).toBe("cannot_donate");
        expect(assessHealth({ ...HEALTHY, weight: "under_45" }, TODAY).outcome).toBe("cannot_donate");
    });

    it("crosses month and year ends correctly", () => {
        expect(assessHealth({ ...HEALTHY, vaccine: "yes" }, "2026-12-20").canDonateFrom).toBe("2027-01-17");
    });
});

describe("healthAnswersSchema", () => {
    const parse = (answers: HealthAnswers) =>
        healthAnswersSchema.safeParse({ version: HEALTH_QUESTIONNAIRE_VERSION, answers });

    it("accepts a full set of answers", () => {
        expect(parse(HEALTHY).success).toBe(true);
    });

    it("rejects a missing answer", () => {
        const { fever: _fever, ...rest } = HEALTHY;
        expect(parse(rest).success).toBe(false);
    });

    it("needs the pregnancy answer only when it's asked", () => {
        expect(parse({ ...HEALTHY, gender: "female" }).success).toBe(false);
        expect(parse({ ...HEALTHY, gender: "female", pregnancy: "none" }).success).toBe(true);
    });

    it("rejects options that don't exist, and lists on single questions", () => {
        expect(parse({ ...HEALTHY, fever: "maybe" }).success).toBe(false);
        expect(parse({ ...HEALTHY, fever: ["no"] }).success).toBe(false);
    });

    it("rejects 'None of these' ticked with a condition", () => {
        expect(parse({ ...HEALTHY, conditions: ["none", "heart"] }).success).toBe(false);
    });

    it("rejects an old version of the questions", () => {
        expect(healthAnswersSchema.safeParse({ version: 0, answers: HEALTHY }).success).toBe(false);
    });

    it("has a unique id for every question and every option within it", () => {
        const ids = HEALTH_QUESTIONS.map((q) => q.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const q of HEALTH_QUESTIONS) {
            const optionIds = q.options.map((o) => o.id);
            expect(new Set(optionIds).size).toBe(optionIds.length);
        }
    });
});
