import type { SOCIAL_PROVIDERS } from "@/data/social-providers";

/** A sign-in provider's Clerk strategy, e.g. "oauth_google". */
export type SocialStrategy = (typeof SOCIAL_PROVIDERS)[number]["strategy"];

/** The words shown to a signed-out visitor on a signed-in-only page. */
export type SignInPromptCopy = {
    /** This page's path, where the visitor lands after signing in. */
    returnTo: string;
    title: string;
    description: string;
};
