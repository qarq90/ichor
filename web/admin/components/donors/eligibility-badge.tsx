"use client";

import { Badge } from "@/components/ui/badge";
import { useFormatDate } from "@/hooks/use-format-date";
import type { Eligibility } from "@/types/admin";

/** Can give today, can give from a date, or can't give. */
export function EligibilityBadge({ eligibility }: { eligibility: Eligibility }) {
    const format = useFormatDate();
    if (eligibility.canDonate) return <Badge>Can give today</Badge>;
    if (eligibility.nextEligibleOn) {
        return <Badge variant="secondary">From {format.day(eligibility.nextEligibleOn)}</Badge>;
    }
    return <Badge variant="outline">Can&apos;t give</Badge>;
}
