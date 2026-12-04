import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/sign-up-form";
import { AuthPage } from "@/components/auth-page/auth-page";

export const metadata: Metadata = {
    title: "Create an account",
};

// Catch-all route, so any /sign-up/… link Clerk emails or redirects to still lands here.
export default function SignUpPage() {
    return (
        <AuthPage>
            <SignUpForm />
        </AuthPage>
    );
}
