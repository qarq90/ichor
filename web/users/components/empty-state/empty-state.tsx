import type { ReactNode } from "react";
import Link from "next/link";
import { actionClass, type ActionVariant } from "./action-class";
import {
    Illustration,
    RandomIllustration,
    type IllustrationName,
} from "@/components/illustration/illustration";
import {
    isIllustrationSet,
    type IllustrationSet,
} from "@/components/illustration/illustration-sets";

function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

/**
 * Shown where a list or section has nothing in it yet: an illustration, a short title,
 * a line saying what will appear here, and what to do next.
 */
export function EmptyState({
    illustration = "empty",
    title,
    description,
    actions,
    size = "md",
    className,
    headingLevel = 2,
}: {
    /** A set (a random pick from it on each visit) or one particular illustration. */
    illustration?: IllustrationSet | IllustrationName;
    title: ReactNode;
    description?: ReactNode;
    /** Usually one or two `<EmptyStateAction>`s. */
    actions?: ReactNode;
    /** "sm" for a card or panel, "md" for a page section, "lg" for a whole page. */
    size?: "sm" | "md" | "lg";
    className?: string;
    /** Keep the page's heading order: 2 under the page h1, 3 inside a section. */
    headingLevel?: 1 | 2 | 3;
}) {
    const Heading = `h${headingLevel}` as const;
    // A fixed box, so pictures of different shapes take the same space.
    const box = cx(
        "aspect-5/4",
        size === "sm" && "w-40",
        size === "md" && "w-60",
        size === "lg" && "w-80",
    );
    return (
        <section
            className={cx(
                "mx-auto flex w-full flex-col items-center text-center",
                size === "sm" && "max-w-sm py-8",
                size === "md" && "max-w-md py-14",
                size === "lg" && "max-w-lg py-20",
                className,
            )}
        >
            {isIllustrationSet(illustration) ? (
                <RandomIllustration set={illustration} className={box} />
            ) : (
                <Illustration name={illustration} className={box} />
            )}
            <Heading
                className={cx(
                    "font-semibold tracking-tight",
                    size === "sm" ? "mt-6 text-lg" : "mt-8 text-2xl",
                )}
            >
                {title}
            </Heading>
            {description && (
                <p
                    className={cx(
                        "mt-2 text-foreground/60",
                        size === "sm"
                            ? "text-sm leading-6"
                            : "text-[15px] leading-7",
                    )}
                >
                    {description}
                </p>
            )}
            {actions && (
                <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
                    {actions}
                </div>
            )}
        </section>
    );
}

/** A pill link for an empty state: filled for the main step, outlined or plain for others. */
export function EmptyStateAction({
    href,
    variant = "primary",
    children,
}: {
    href: string;
    variant?: ActionVariant;
    children: ReactNode;
}) {
    return (
        <Link href={href} className={actionClass(variant)}>
            {children}
        </Link>
    );
}
