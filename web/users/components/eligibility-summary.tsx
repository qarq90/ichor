"use client";

import { format } from "date-fns";
import {
  checkEligibility,
  eligibilityInputFromProfile,
  ELIGIBILITY_DISCLAIMER,
  type EligibilityInput,
} from "@haema/shared";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

/** Runs the shared eligibility rules (never re-implemented here) and shows the outcome. */
export function EligibilitySummary({ input }: { input: EligibilityInput }) {
  const result = checkEligibility(input, new Date());

  // TODO(ui): result styling pending.
  return (
    <div className="flex flex-col gap-2">
      <Alert variant={result.eligible ? "default" : "destructive"}>
        <AlertTitle>{result.eligible ? "You can donate whole blood" : "You can't donate right now"}</AlertTitle>
        {!result.eligible && (
          <AlertDescription>
            <ul className="list-disc pl-4">
              {result.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            {result.nextEligibleDate && <p>You can donate again from {format(result.nextEligibleDate, "d MMM yyyy")}.</p>}
          </AlertDescription>
        )}
      </Alert>
      <p className="text-xs">{ELIGIBILITY_DISCLAIMER}</p>
    </div>
  );
}

/** Stored YYYY-MM-DD strings → checkEligibility input (shared rule). */
export const toEligibilityInput = eligibilityInputFromProfile;
