import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/sign-in-form";
import { AuthPage } from "@/components/auth-page/auth-page";

export const metadata: Metadata = {
    title: "Sign in",
};

// Catch-all route, so any /sign-in/… link Clerk emails or redirects to still lands here.
export default function SignInPage() {
    return (
        <AuthPage>
            <SignInForm />
        </AuthPage>
    );
}
