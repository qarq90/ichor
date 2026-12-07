import { AppleIcon, FacebookIcon, GoogleIcon } from "@/components/auth/social-icons";

/** The sign-in providers offered, in display order. Each must be enabled in Clerk's dashboard. */
export const SOCIAL_PROVIDERS = [
    { strategy: "oauth_google", name: "Google", Icon: GoogleIcon },
    { strategy: "oauth_apple", name: "Apple", Icon: AppleIcon },
    { strategy: "oauth_facebook", name: "Facebook", Icon: FacebookIcon },
] as const;
