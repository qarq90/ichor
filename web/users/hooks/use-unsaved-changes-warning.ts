"use client";

import { useEffect } from "react";

/** Asks before the tab is closed or reloaded while a form has unsaved changes (spec P1). */
export function useUnsavedChangesWarning(dirty: boolean) {
    useEffect(() => {
        if (!dirty) return;
        function onBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
        }
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [dirty]);
}
