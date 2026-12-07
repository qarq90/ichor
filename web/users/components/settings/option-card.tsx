"use client";

import { useId, type ReactNode } from "react";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

/** A radio choice drawn as a card: the whole card is the label, with the radio in it. */
export function OptionCard({
    value,
    title,
    description,
    preview,
    className,
}: {
    value: string;
    title: ReactNode;
    description?: ReactNode;
    /** Shown above the text, e.g. a small picture of a theme. */
    preview?: ReactNode;
    className?: string;
}) {
    // Names the radio for screen readers; the wrapping label alone doesn't reach Radix's button.
    const titleId = useId();
    return (
        <label
            className={cn(
                "flex cursor-pointer flex-col gap-3 rounded-2xl border p-3 transition-colors hover:bg-accent/60 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60",
                className,
            )}
        >
            {preview}
            <span className="flex items-start gap-2.5 px-0.5">
                <RadioGroupItem value={value} className="mt-0.5" aria-labelledby={titleId} />
                <span className="min-w-0">
                    <span id={titleId} className="block text-[15px] font-medium">
                        {title}
                    </span>
                    {description && (
                        <span className="mt-0.5 block text-sm text-muted-foreground">{description}</span>
                    )}
                </span>
            </span>
        </label>
    );
}
