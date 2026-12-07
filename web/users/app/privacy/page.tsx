import type { Metadata } from "next";
import { DocPage } from "@/components/doc-page/doc-page";
import { PRIVACY_SECTIONS } from "@/data/docs/privacy";

export const metadata: Metadata = {
    title: "Privacy policy",
    description: "What data Haema collects, why, and how it is protected.",
};

export default function PrivacyPage() {
    return (
        <DocPage
            title="Privacy policy"
            updated="4 December 2026"
            intro={
                <p>
                    Haema handles health information, so we collect only what we need to connect
                    donors, patients and blood banks, and we protect it carefully. This policy
                    explains what we collect, why, who can see it, and the choices you have.
                </p>
            }
            sections={PRIVACY_SECTIONS}
        />
    );
}
