import type { Metadata } from "next";
import { AuthPage } from "@/components/auth-page/auth-page";
import { SsoCallback } from "@/components/auth/sso-callback";

export const metadata: Metadata = {
    title: "Signing in",
};

// Google sends people back here; Clerk finishes the sign-in, then we move them on.
export default function SsoCallbackPage() {
    return (
        <AuthPage>
            <SsoCallback />
        </AuthPage>
    );
}
