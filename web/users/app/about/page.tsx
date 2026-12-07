import type { Metadata } from "next";
import { DocPage } from "@/components/doc-page/doc-page";
import { ABOUT_SECTIONS } from "@/data/docs/about";

export const metadata: Metadata = {
    title: "About",
    description: "Why Haema exists and how it connects donors, patients and blood banks.",
};

export default function AboutPage() {
    return (
        <DocPage
            title="About Haema"
            intro={
                <p>
                    Haema connects blood donors, people who need blood, blood banks and doctors, in
                    real time.
                </p>
            }
            sections={ABOUT_SECTIONS}
        />
    );
}
