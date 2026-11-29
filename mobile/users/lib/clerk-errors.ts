type HasGlobalErrors = { global: { message: string }[] | null };

// First non-field error from a Clerk Core 3 sign-in/sign-up signal, for a form-level message.
export function firstGlobalError(errors: HasGlobalErrors): string | null {
  return errors.global?.[0]?.message ?? null;
}
