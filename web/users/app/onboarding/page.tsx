import type { Metadata } from "next";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Welcome",
};

// Clerk sends new accounts here after sign-up (NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL).
export default function OnboardingPage() {
    return <PageLayout title="Welcome to Haema" />;
}
