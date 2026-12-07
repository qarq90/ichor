import type { Metadata } from "next";
import Link from "next/link";
import { DocPage } from "@/components/doc-page/doc-page";
import { FAQ_SECTIONS } from "@/data/docs/faq";

export const metadata: Metadata = {
    title: "FAQ",
    description:
        "Answers to common questions about donating blood and using Haema.",
};

export default function FaqPage() {
    return (
        <DocPage
            title="Frequently asked questions"
            intro={
                <p>
                    Answers about donating blood, raising requests and using
                    Haema. Can&apos;t find what you need?{" "}
                    <Link
                        href="/contact"
                        className="text-primary underline underline-offset-2"
                    >
                        Contact us
                    </Link>
                    .
                </p>
            }
            sections={FAQ_SECTIONS}
        />
    );
}
