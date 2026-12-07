"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import {
    AVAILABILITY_PAUSE_MAX_DAYS,
    AVAILABILITY_PAUSE_MIN_DAYS,
    type Availability,
} from "@haema/shared";
import { ConfirmDialog } from "@/components/settings/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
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
        <div className="flex flex-col gap-1.5">
            <label className="flex cursor-pointer items-center gap-3">
                <Switch
                    checked={on}
                    disabled={save.isPending}
                    onCheckedChange={(checked) => commit({ available: checked, pausedUntil: null })}
                />
                <span className="text-[15px] font-medium">
                    {paused
                        ? `Paused until ${formatDate(new Date(`${availability.pausedUntil}T00:00:00`), display.dateFormat)}`
                        : on
                          ? "Available to donate"
                          : "Not available"}
                </span>
                {save.isPending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            </label>
            <div className="pl-12 text-sm">
                {paused ? (
                    <Button variant="link" className="h-auto p-0" onClick={() => commit({ available: true, pausedUntil: null })}>
                        Resume now
                    </Button>
                ) : (
                    on && (
                        <Button variant="link" className="h-auto p-0" onClick={() => setPauseOpen(true)}>
                            Pause until…
                        </Button>
                    )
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
                    <Input
                        type="date"
                        aria-label="Pause until"
                        min={minPause}
                        max={maxPause}
                        value={pauseDate}
                        onChange={(e) => setPauseDate(e.target.value)}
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
