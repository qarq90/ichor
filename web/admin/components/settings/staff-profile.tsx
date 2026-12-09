"use client";

import { useClerk } from "@clerk/nextjs";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QueryProblem } from "@/components/not-connected/not-connected";
import { Badge } from "@/components/ui/badge";
import { useStaffMe } from "@/lib/queries/admin";
import { Section } from "./section";
import { SettingsSkeleton } from "./settings-skeleton";

/** Staff settings → Profile (staff spec §1): identity and role. The role is set by Haema, not here. */
export function StaffProfile() {
    const me = useStaffMe();
    const clerk = useClerk();
    if (me.isPending) return <SettingsSkeleton />;
    if (me.isError) {
        return (
            <QueryProblem
                error={me.error}
                onRetry={() => void me.refetch()}
                notConnected="Your staff profile will load here once the Haema API is connected."
            />
        );
    }
    const { name, email, role, permissions } = me.data;
    return (
        <div className="space-y-6">
            <Section
                title="You"
                description="Your name, email and password are kept by Haema's sign-in service."
                footer={
                    <div className="flex justify-end">
                        <Button variant="outline" onClick={() => clerk.openUserProfile()}>
                            Edit account
                        </Button>
                    </div>
                }
            >
                <dl className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <dt className="text-sm text-muted-foreground">Name</dt>
                        <dd className="mt-1 text-[15px] font-medium">{name}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted-foreground">Email</dt>
                        <dd className="mt-1 text-[15px] font-medium break-all">{email ?? "None"}</dd>
                    </div>
                </dl>
            </Section>
            <Section
                title="Role"
                description={role.description}
                action={
                    <Badge variant="secondary" className="gap-1">
                        <Lock className="size-3" aria-hidden="true" /> Managed by Haema
                    </Badge>
                }
            >
                <p className="text-lg font-semibold">{role.label}</p>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {permissions.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-[15px]">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                            {p}
                        </li>
                    ))}
                </ul>
            </Section>
        </div>
    );
}
