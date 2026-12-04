import type { Metadata } from "next";
import { EmptyState, EmptyStateAction } from "@/components/empty-state/empty-state";

export const metadata: Metadata = {
    title: "Page not found",
};

export default function NotFound() {
    return (
        <main id="main" className="flex flex-1 items-center px-5 sm:px-10">
            <EmptyState
                illustration="error"
                size="lg"
                headingLevel={1}
                title="We couldn't find that page"
                description="The link may be old, or the page may have moved. Let's get you somewhere useful."
                actions={
                    <>
                        <EmptyStateAction href="/">Go home</EmptyStateAction>
                        <EmptyStateAction href="/contact" variant="secondary">
                            Contact us
                        </EmptyStateAction>
                    </>
                }
            />
        </main>
    );
}
