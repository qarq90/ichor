"use client";

import { useState } from "react";
import { CalendarDays, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

/** YYYY-MM-DD ↔ a local Date at midnight, so the calendar shows the same day everywhere. */
function toDate(iso: string): Date {
    const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
    return new Date(y, m - 1, d);
}

function toIso(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

type DateFieldProps = {
    id?: string;
    value: string | null | undefined;
    onChange: (value: string | null) => void;
    onBlur?: () => void;
    /** Earliest and latest days that can be picked, as YYYY-MM-DD. */
    min?: string;
    max?: string;
    placeholder?: string;
    /** Shows a clear button, for optional dates. */
    clearable?: boolean;
    readOnly?: boolean;
    "aria-invalid"?: boolean;
    "aria-label"?: string;
    "aria-describedby"?: string;
};

/**
 * A date picker (shadcn Popover + Calendar) that reads and writes YYYY-MM-DD, the format
 * the shared schemas use. Month and year dropdowns make far-off dates like a birth date quick.
 */
export function DateField({
    id,
    value,
    onChange,
    onBlur,
    min,
    max,
    placeholder = "Pick a date",
    clearable,
    readOnly,
    ...aria
}: DateFieldProps) {
    const [open, setOpen] = useState(false);
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    const selected = value ? toDate(value) : undefined;
    const minDate = min ? toDate(min) : undefined;
    const maxDate = max ? toDate(max) : undefined;

    return (
        <div className="relative">
            <Popover
                open={open && !readOnly}
                onOpenChange={(next) => {
                    setOpen(next);
                    if (!next) onBlur?.();
                }}
            >
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        disabled={readOnly}
                        aria-invalid={aria["aria-invalid"]}
                        aria-label={aria["aria-label"]}
                        aria-describedby={aria["aria-describedby"]}
                        className={cn(
                            "h-11 w-full justify-between rounded-xl px-3.5 text-[15px] font-normal",
                            !selected && "text-muted-foreground",
                            readOnly && "disabled:opacity-100",
                            "aria-invalid:border-destructive",
                        )}
                    >
                        {selected ? formatDate(selected, display.dateFormat) : placeholder}
                        <CalendarDays className={cn("size-4 text-muted-foreground", clearable && selected && "mr-7")} aria-hidden="true" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        captionLayout="dropdown"
                        selected={selected}
                        defaultMonth={selected ?? maxDate}
                        startMonth={minDate}
                        endMonth={maxDate}
                        disabled={[...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])]}
                        onSelect={(date) => {
                            onChange(date ? toIso(date) : null);
                            setOpen(false);
                        }}
                    />
                </PopoverContent>
            </Popover>
            {clearable && selected && !readOnly && (
                <button
                    type="button"
                    aria-label="Clear date"
                    onClick={() => onChange(null)}
                    className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                >
                    <X className="size-3.5" aria-hidden="true" />
                </button>
            )}
        </div>
    );
}
