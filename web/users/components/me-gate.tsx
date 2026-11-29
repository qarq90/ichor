"use client";

import type { ReactNode } from "react";
import type { MeDTO } from "@haema/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useMe } from "@/lib/queries/me";

/** Loads /me and renders children with it, with plain loading and error states. */
export function MeGate({ children }: { children: (me: MeDTO) => ReactNode }) {
  const me = useMe();

  // TODO(ui): loading skeleton pending.
  if (me.isPending) return <p className="text-sm">Loading…</p>;
  if (me.isError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Couldn&apos;t load your account. Is the API running? ({me.error.message})</AlertDescription>
      </Alert>
    );
  }
  return <>{children(me.data)}</>;
}
