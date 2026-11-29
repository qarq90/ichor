"use client";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/lib/api";

export const errorText = (err: unknown, fallback = "Something went wrong.") =>
  err instanceof ApiError ? err.message : fallback;

// TODO(ui): loading / error states pending.
export function Loading() {
  return <p className="text-sm">Loading…</p>;
}

export function LoadError({ error }: { error: Error }) {
  return (
    <Alert variant="destructive">
      <AlertDescription>Couldn&apos;t load this. Is the API running? ({error.message})</AlertDescription>
    </Alert>
  );
}

export function MutationError({ error }: { error: unknown }) {
  if (!error) return null;
  return <p className="text-sm text-destructive">{errorText(error)}</p>;
}
