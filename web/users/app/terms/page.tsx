import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page/doc-page";
import { TERMS_SECTIONS } from "@/data/docs/terms";

export const metadata: Metadata = {
    title: "Terms of use",
    description: "The terms that apply when you use Haema.",
};

export default function TermsPage() {
    return (
        <DocPage
            title="Terms of use"
            updated="4 December 2026"
            intro={
                <p>
                    These terms explain how Haema works, what you can expect from us, and what we
                    expect from everyone who uses it. Please read them alongside our{" "}
                    <Link href="/privacy" className="text-primary underline underline-offset-2">
                        privacy policy
                    </Link>
                    .
                </p>
            }
            sections={TERMS_SECTIONS}
        />
    );
}
