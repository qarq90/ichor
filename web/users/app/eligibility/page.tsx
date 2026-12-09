import type { Metadata } from "next";
import { DonorGuide } from "@/components/eligibility/donor-guide";
import { EligibilityChecker } from "@/components/eligibility/eligibility-checker";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Can I donate?",
};

export default function EligibilityPage() {
    return (
        <PageLayout
            title="Can I donate?"
            description="Check yourself against India's donor rules. The answer updates as you type."
        >
            <EligibilityChecker />
            <DonorGuide />
        </PageLayout>
    );
}
