"use client";

import { useState, useId } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import {
    AVAILABILITY_PAUSE_MAX_DAYS,
    AVAILABILITY_PAUSE_MIN_DAYS,
    type Availability,
} from "@haema/shared";
import { ConfirmDialog } from "@/components/settings/confirm-dialog";
import { DateField } from "@/components/forms/date-field";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate } from "@/lib/format";
import { useSaveAvailability } from "@/lib/queries/profile";

function isoDaysFrom(base: Date, days: number) {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

/**
 * The availability switch with "Pause until…" (spec §2.1). It saves at once (P1); turning
 * it off while offers are open asks first, because the offers are withdrawn.
 */
export function AvailabilityControl({
    availability,
    openOffers,
}: {
    availability: Availability;
    openOffers: number;
}) {
    const save = useSaveAvailability();
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    const [today] = useState(() => new Date());
    const [confirmOff, setConfirmOff] = useState<Availability | null>(null);
    const [pauseOpen, setPauseOpen] = useState(false);
    const [pauseDate, setPauseDate] = useState("");
    const switchId = useId();

    const todayIso = today.toISOString().slice(0, 10);
    const paused = !!availability.pausedUntil && availability.pausedUntil > todayIso;
    const on = availability.available && !paused;
    const minPause = isoDaysFrom(today, AVAILABILITY_PAUSE_MIN_DAYS);
    const maxPause = isoDaysFrom(today, AVAILABILITY_PAUSE_MAX_DAYS);

    function commit(next: Availability) {
        if (!next.available && on && openOffers > 0) {
            setConfirmOff(next);
            return;
        }
        save.mutate(next, {
            onError: () => toast.error("We couldn't change your availability. Try again."),
        });
    }

    return (
        // Same shape as the blood group badge beside it: a 56px tile, then a title and a second line.
        <div className="flex items-center gap-3">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl">
                <Switch
                    id={switchId}
                    checked={on}
                    disabled={save.isPending}
                    onCheckedChange={(checked) => commit({ available: checked, pausedUntil: null })}
                />
            </span>
            <div className="text-sm">
                <label htmlFor={switchId} className="flex cursor-pointer items-center gap-2 font-medium">
                    {paused
                        ? `Paused until ${formatDate(new Date(`${availability.pausedUntil}T00:00:00`), display.dateFormat)}`
                        : on
                          ? "Available to donate"
                          : "Not available"}
                    {save.isPending && <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />}
                </label>
                {paused ? (
                    <Button
                        variant="link"
                        className="h-auto p-0 text-sm font-normal"
                        onClick={() => commit({ available: true, pausedUntil: null })}
                    >
                        Resume now
                    </Button>
                ) : on ? (
                    <Button variant="link" className="h-auto p-0 text-sm font-normal" onClick={() => setPauseOpen(true)}>
                        Pause until…
                    </Button>
                ) : (
                    <p className="text-muted-foreground">Not matched for requests</p>
                )}
            </div>

            <Dialog open={pauseOpen} onOpenChange={setPauseOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Pause until</DialogTitle>
                        <DialogDescription>
                            You won&apos;t get request alerts or be matched until then. On that date you&apos;re
                            available again, and we&apos;ll let you know.
                        </DialogDescription>
                    </DialogHeader>
                    <DateField
                        aria-label="Pause until"
                        min={minPause}
                        max={maxPause}
                        value={pauseDate || null}
                        onChange={(v) => setPauseDate(v ?? "")}
                        placeholder="Pick a date"
                    />
                    <p className="text-sm text-muted-foreground">
                        Between tomorrow and {AVAILABILITY_PAUSE_MAX_DAYS} days from today.
                    </p>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setPauseOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            disabled={!pauseDate || pauseDate < minPause || pauseDate > maxPause}
                            onClick={() => {
                                commit({ available: false, pausedUntil: pauseDate });
                                setPauseOpen(false);
                            }}
                        >
                            Pause
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <ConfirmDialog
                open={!!confirmOff}
                onOpenChange={(open) => !open && setConfirmOff(null)}
                title="Withdraw your offer to donate?"
                confirmLabel="Turn availability off"
                destructive
                onConfirm={() => {
                    if (confirmOff) save.mutate(confirmOff);
                    setConfirmOff(null);
                }}
            >
                <p>
                    You&apos;ve offered to donate for {openOffers} open{" "}
                    {openOffers === 1 ? "request" : "requests"}. Turning availability off withdraws{" "}
                    {openOffers === 1 ? "that offer" : "those offers"} and tells the blood bank.
                </p>
            </ConfirmDialog>
        </div>
    );
}
