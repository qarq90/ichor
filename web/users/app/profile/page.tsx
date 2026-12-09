import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { EmptyState, EmptyStateAction } from "@/components/empty-state/empty-state";
import { PageLayout } from "@/components/page-layout/page-layout";
import { DonationHistory } from "@/components/profile/donation-history";
import { EligibilityCard } from "@/components/profile/eligibility-card";
import { HealthGate } from "@/components/profile/health-check/health-gate";
import { MyDetailsForm } from "@/components/profile/my-details-form";
import { MyRequests } from "@/components/profile/my-requests";
import { ProfileHeader } from "@/components/profile/profile-header";

export const metadata: Metadata = {
    title: "Profile",
};

/** One page: who you are, whether you can donate, your details and your history (spec §2). */
export default function ProfilePage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/profile",
                title: "Sign in to see your profile",
                description: "Your blood group, donation history and eligibility live here once you're signed in.",
            }}
        >
            <PageLayout title="Profile" description="Only you can see this page.">
                <div className="mt-10 space-y-6 lg:mt-14">
                    <ProfileHeader />
                    {/* The health check comes first; My details and eligibility show once it's done. */}
                    <HealthGate>
                        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
                            <MyDetailsForm />
                            <div className="lg:sticky lg:top-8">
                                <EligibilityCard />
                            </div>
                        </div>
                    </HealthGate>
                    <DonationHistory
                        empty={
                            <EmptyState
                                size="sm"
                                headingLevel={3}
                                title="No donations yet"
                                description="When a blood bank records a donation, it shows up here."
                                actions={<EmptyStateAction href="/camps">Find a donation camp</EmptyStateAction>}
                            />
                        }
                    />
                    <MyRequests
                        empty={
                            <EmptyState
                                size="sm"
                                headingLevel={3}
                                title="You haven't raised any requests"
                                description="If a patient needs blood, you can ask donors and blood banks nearby."
                                actions={<EmptyStateAction href="/requests/new">Request blood</EmptyStateAction>}
                            />
                        }
                    />
                </div>
            </PageLayout>
        </SignedInOnly>
    );
}
