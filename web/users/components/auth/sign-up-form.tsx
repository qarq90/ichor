"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import { goTo, safeRedirect } from "@/lib/auth-redirect";
import {
    AuthShell,
    Divider,
    Field,
    FormError,
    SocialButtons,
    SubmitButton,
    TextButton,
} from "./auth-ui";
import type { SocialStrategy } from "@/types/auth";

/** New accounts start here (NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL). */
const ONBOARDING = "/onboarding";

/**
 * Haema's own sign-up form, driven by Clerk's `useSignUp()`: email and password, then a
 * 6-digit code sent to that email to prove it's theirs.
 */
export function SignUpForm() {
    const { signUp, errors, fetchStatus } = useSignUp();
    const router = useRouter();
    const params = useSearchParams();
    const returnTo = params.get("redirect_url");

    const [step, setStep] = useState<"details" | "verify">("details");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const busy = fetchStatus === "fetching";

    async function onDetails(e: FormEvent) {
        e.preventDefault();
        const { error } = await signUp.password({ emailAddress: email, password });
        if (error) return; // Shown from `errors` below.
        const sent = await signUp.verifications.sendEmailCode();
        if (!sent.error) setStep("verify");
    }

    async function onVerify(e: FormEvent) {
        e.preventDefault();
        const { error } = await signUp.verifications.verifyEmailCode({ code });
        if (error || signUp.status !== "complete") return;
        await signUp.finalize({
            // A new account goes to onboarding first, wherever it was heading.
            navigate: ({ decorateUrl }) => goTo(decorateUrl(ONBOARDING), router.push),
        });
    }

    async function withProvider(strategy: SocialStrategy) {
        await signUp.sso({
            strategy,
            redirectUrl: ONBOARDING,
            redirectCallbackUrl: `/sso-callback?redirect_url=${encodeURIComponent(
                safeRedirect(returnTo, ONBOARDING),
            )}`,
        });
    }

    const globalError = errors.global?.[0]?.message ?? null;
    const signInHref = returnTo
        ? `/sign-in?redirect_url=${encodeURIComponent(returnTo)}`
        : "/sign-in";

    if (step === "verify") {
        return (
            <AuthShell
                title="Verify your email"
                description={
                    <>
                        We sent a 6-digit code to <span className="text-foreground">{email}</span>.
                    </>
                }
                footer={
                    <>
                        Didn&apos;t get it?{" "}
                        <TextButton
                            onClick={() => signUp.verifications.sendEmailCode()}
                            disabled={busy}
                        >
                            Send a new code
                        </TextButton>
                    </>
                }
            >
                <form onSubmit={onVerify} className="space-y-5">
                    <FormError message={globalError} />
                    <Field
                        label="Code"
                        name="code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        required
                        autoFocus
                        value={code}
                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                        error={errors.fields.code?.message}
                    />
                    <SubmitButton busy={busy}>Verify and continue</SubmitButton>
                </form>
            </AuthShell>
        );
    }

    return (
        <AuthShell
            title="Create your account"
            description="Join Haema to request blood, book donations and follow every unit you give."
            footer={
                <>
                    Already have an account?{" "}
                    <Link
                        href={signInHref}
                        className="rounded font-medium text-primary underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        Sign in
                    </Link>
                </>
            }
        >
            <SocialButtons onSelect={withProvider} disabled={busy} />
            <Divider />
            <form onSubmit={onDetails} className="space-y-5">
                <FormError message={globalError} />
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.fields.emailAddress?.message}
                />
                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.fields.password?.message}
                />
                {/* Clerk's bot protection shows its check here when it needs one. */}
                <div id="clerk-captcha" />
                <SubmitButton busy={busy}>Create account</SubmitButton>
            </form>
        </AuthShell>
    );
}
