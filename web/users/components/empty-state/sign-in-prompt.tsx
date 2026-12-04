import type { ReactNode } from "react";
import type { IllustrationName } from "@/components/illustration/illustration";
import type { IllustrationSet } from "@/components/illustration/illustration-sets";
import { EmptyState, EmptyStateAction } from "./empty-state";
import { GoBackButton } from "./go-back-button";

/**
 * Asks a signed-out visitor to sign in before using something, with a way to create an
 * account. `returnTo` (a path in Haema, e.g. "/requests/new") is where they land after.
 */
export function SignInPrompt({
    returnTo,
    title = "Sign in to continue",
    description = "Sign in to request blood, book donations and follow every unit you give.",
    illustration = "sign-in",
    size = "md",
    headingLevel,
    showBack = false,
}: {
    returnTo?: string;
    title?: ReactNode;
    description?: ReactNode;
    illustration?: IllustrationSet | IllustrationName;
    size?: "sm" | "md" | "lg";
    headingLevel?: 1 | 2 | 3;
    /** Adds a "Go back" button, for when the prompt fills the whole page. */
    showBack?: boolean;
}) {
    const query = returnTo
        ? `?redirect_url=${encodeURIComponent(returnTo)}`
        : "";
    return (
        <EmptyState
            illustration={illustration}
            title={title}
            description={description}
            size={size}
            headingLevel={headingLevel}
            actions={
                <>
                    {showBack && <GoBackButton />}
                    <EmptyStateAction href={`/sign-in${query}`}>
                        Sign in
                    </EmptyStateAction>
                    <EmptyStateAction
                        href={`/sign-up${query}`}
                        variant="secondary"
                    >
                        Create an account
                    </EmptyStateAction>
                </>
            }
        />
    );
}
