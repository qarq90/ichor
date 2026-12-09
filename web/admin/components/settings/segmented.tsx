"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

/** A row of mutually exclusive choices that look like one pill, e.g. 5 · 10 · 25 · 50 km. */
export function Segmented<T extends string>({
    value,
    onChange,
    options,
    label,
    disabled,
    className,
}: {
    value: T;
    onChange: (value: T) => void;
    options: readonly { value: T; label: string }[];
    /** Names the group for screen readers. */
    label: string;
    disabled?: boolean;
    className?: string;
}) {
    return (
        <RadioGroupPrimitive.Root
            value={value}
            onValueChange={(next) => onChange(next as T)}
            aria-label={label}
            disabled={disabled}
            orientation="horizontal"
            className={cn("inline-flex rounded-full border bg-muted p-1", className)}
        >
            {options.map((option) => (
                <RadioGroupPrimitive.Item
                    key={option.value}
                    value={option.value}
                    className="h-9 cursor-pointer rounded-full px-4 text-sm font-medium whitespace-nowrap text-foreground/70 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-background data-[state=checked]:text-foreground data-[state=checked]:shadow-sm"
                >
                    {option.label}
                </RadioGroupPrimitive.Item>
            ))}
        </RadioGroupPrimitive.Root>
    );
}
