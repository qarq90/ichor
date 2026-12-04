import type { ReactNode } from "react";

/**
 * The frame every page sits in: the shared padding and width, and a header whose h1 is
 * the page's title. Pages put their own content below it as children.
 */
export function PageLayout({
    title,
    meta,
    description,
    actions,
    aside,
    children,
}: {
    /** Shown as the page's h1. */
    title: ReactNode;
    /** Small line under the title, e.g. "Last updated …". */
    meta?: ReactNode;
    description?: ReactNode;
    /** Buttons or links under the description. */
    actions?: ReactNode;
    /** Shown beside the page on the left, e.g. a page outline. */
    aside?: ReactNode;
    children?: ReactNode;
}) {
    const main = (
        <main id="main" className="min-w-0 flex-1 px-5 py-12 sm:px-10 lg:px-14 lg:py-20">
            <div className="mx-auto max-w-6xl">
                <header className="max-w-6xl">
                    <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
                    {meta && <p className="mt-3 text-sm text-foreground/55">{meta}</p>}
                    {description && (
                        <div className="mt-5 text-lg leading-8 text-foreground/70">
                            {description}
                        </div>
                    )}
                    {actions && (
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>
                    )}
                </header>
                {children}
            </div>
        </main>
    );

    if (!aside) return main;
    return (
        <div className="flex flex-1">
            {aside}
            {main}
        </div>
    );
}
