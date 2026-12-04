import type { Metadata } from "next";
import { SignedInOnly } from "@/components/auth/signed-in-only";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Profile",
};

export default function ProfilePage() {
    return (
        <SignedInOnly
            prompt={{
                returnTo: "/profile",
                title: "Sign in to see your profile",
                description: "Your blood group, donation history and eligibility live here once you're signed in.",
            }}
        >
            <PageLayout title="Profile" />
        </SignedInOnly>
    );
}
