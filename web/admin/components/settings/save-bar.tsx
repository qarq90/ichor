"use client";

import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Save changes and Discard for a section (spec P1): both work only once something changed. */
export function SaveBar({
    dirty,
    saving = false,
    disabled = false,
    onDiscard,
    note,
}: {
    dirty: boolean;
    saving?: boolean;
    /** Turns both buttons off, e.g. while the section isn't connected. */
    disabled?: boolean;
    onDiscard: () => void;
    /** A short line on the left, e.g. where the settings are kept. */
    note?: string;
}) {
    return (
        <>
            {note && <p className="mr-auto text-sm text-muted-foreground">{note}</p>}
            <Button
                type="button"
                variant="ghost"
                onClick={onDiscard}
                disabled={disabled || !dirty || saving}
            >
                Discard
            </Button>
            <Button type="submit" disabled={disabled || !dirty || saving}>
                {saving && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                Save changes
            </Button>
        </>
    );
}
