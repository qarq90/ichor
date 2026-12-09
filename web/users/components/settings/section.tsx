import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A titled card that groups related settings. Each one saves on its own (spec P1). */
export function Section({
    title,
    description,
    action,
    footer,
    children,
    className,
    wideDescription,
}: {
    title: ReactNode;
    description?: ReactNode;
    /** Shown beside the title, e.g. a badge or a link. */
    action?: ReactNode;
    /** Shown under a divider, e.g. Save and Discard. */
    footer?: ReactNode;
    children?: ReactNode;
    className?: string;
    /** Lets the description run the full width of the card instead of a reading width. */
    wideDescription?: boolean;
}) {
    return (
        <section className={cn("rounded-2xl border bg-card text-card-foreground", className)}>
            <div className="px-5 py-6 sm:px-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className={cn("min-w-0", wideDescription && "flex-1")}>
                        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
                        {description && (
                            <p className={cn("mt-1 text-sm leading-6 text-muted-foreground", !wideDescription && "max-w-2xl")}>
                                {description}
                            </p>
                        )}
                    </div>
                    {action}
                </div>
                {children && <div className="mt-6">{children}</div>}
            </div>
            {footer && (
                <div className="flex flex-wrap items-center justify-end gap-3 border-t px-5 py-4 sm:px-7">
                    {footer}
                </div>
            )}
        </section>
    );
}

/**
 * One setting inside a Section: its label and help on the left, the control on the right.
 * Rows carry their own vertical padding; wrap a list of them in `-my-4 divide-y`.
 */
export function SettingRow({
    label,
    description,
    htmlFor,
    children,
}: {
    label: ReactNode;
    description?: ReactNode;
    /** The control's id, so clicking the label focuses it. */
    htmlFor?: string;
    children: ReactNode;
}) {
    const labelClass = "text-[15px] font-medium";
    return (
        <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0">
                {htmlFor ? (
                    <label htmlFor={htmlFor} className={labelClass}>
                        {label}
                    </label>
                ) : (
                    <div className={labelClass}>{label}</div>
                )}
                {description && (
                    <p className="mt-0.5 text-sm leading-6 text-muted-foreground">{description}</p>
                )}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    );
}
