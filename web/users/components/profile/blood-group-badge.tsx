import { BLOOD_GROUPS, type BloodGroup } from "@haema/shared";
import type { BloodGroupStatus } from "@/types/profile";

/** The donor's blood group and who set it: themselves, or a bank's test. */
export function BloodGroupBadge({ group, status }: { group: BloodGroup | "unknown"; status: BloodGroupStatus }) {
    const known = (BLOOD_GROUPS as readonly string[]).includes(group);
    return (
        <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-primary">
                {known ? group : "?"}
            </span>
            <div className="text-sm">
                <p className="font-medium">{known ? "Blood group" : "Blood group unknown"}</p>
                <p className="text-muted-foreground">
                    {status.kind === "confirmed" ? `Confirmed by ${status.bankName}` : "Self-reported"}
                </p>
            </div>
        </div>
    );
}
