import { Suspense, type ReactNode } from "react";
import { PageLayout } from "@/components/page-layout/page-layout";
import { SettingsNav, SettingsNavView } from "./settings-nav";

/**
 * The frame shared by Settings and the pages its nav links to (About, FAQs, Contact,
 * Privacy policy, Terms): the page title, the settings nav, and the page's own content.
 */
export function SettingsFrame({
    heading,
    children,
}: {
    /** Shown as the page's h1, e.g. "Settings" or "FAQs". */
    heading: string;
    children?: ReactNode;
}) {
    return (
        <PageLayout title={heading}>
            <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
                {/* min-w-0 lets the tab row scroll instead of widening the column. */}
                <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
                    {/* Reading the path can suspend; show the tabs without a highlight meanwhile. */}
                    <Suspense fallback={<SettingsNavView pathname={null} />}>
                        <SettingsNav />
                    </Suspense>
                </div>
                <div className="min-w-0">{children}</div>
            </div>
        </PageLayout>
    );
}

/** The frame of every Settings route: the page title, the section tabs and the section. */
export function SettingsPage({
    title,
    description,
    children,
}: {
    /** The section's name, e.g. "Display". */
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <SettingsFrame heading="Settings">
            <header>
                <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
                <p className="mt-1.5 text-[15px] leading-7 text-muted-foreground">{description}</p>
            </header>
            <div className="mt-6 space-y-6">{children}</div>
        </SettingsFrame>
    );
}
