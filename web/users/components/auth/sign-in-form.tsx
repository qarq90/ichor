"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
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

/**
 * Haema's own sign-in form, driven by Clerk's `useSignIn()`. Email and password first;
 * if Clerk wants extra proof (a new device, or two-step verification), a code is
 * emailed and asked for on a second step.
 */
export function SignInForm() {
    const { signIn, errors, fetchStatus } = useSignIn();
    const router = useRouter();
    const params = useSearchParams();
    const returnTo = params.get("redirect_url");
    // Checked when used (on the client), so a crafted link can only lead back into Haema.
    const destination = () => safeRedirect(returnTo);

    const [step, setStep] = useState<"credentials" | "code">("credentials");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");
    const [notice, setNotice] = useState<string | null>(null);
    const busy = fetchStatus === "fetching";

    async function finish() {
        await signIn.finalize({
            navigate: ({ decorateUrl }) => goTo(decorateUrl(destination()), router.push),
        });
    }

    async function onCredentials(e: FormEvent) {
        e.preventDefault();
        setNotice(null);
        const { error } = await signIn.password({ emailAddress: email, password });
        if (error) return; // Shown from `errors` below.

        if (signIn.status === "complete") return finish();
        if (signIn.status === "needs_second_factor" || signIn.status === "needs_client_trust") {
            const canEmail = signIn.supportedSecondFactors.some((f) => f.strategy === "email_code");
            if (canEmail) {
                const sent = await signIn.mfa.sendEmailCode();
                if (!sent.error) setStep("code");
                return;
            }
        }
        setNotice("This account needs a sign-in step we don't support yet. Please contact us.");
    }

    async function onCode(e: FormEvent) {
        e.preventDefault();
        const { error } = await signIn.mfa.verifyEmailCode({ code });
        if (!error && signIn.status === "complete") await finish();
    }

    async function withProvider(strategy: SocialStrategy) {
        setNotice(null);
        await signIn.sso({
            strategy,
            redirectUrl: destination(),
            redirectCallbackUrl: `/sso-callback?redirect_url=${encodeURIComponent(destination())}`,
        });
    }

    const globalError = notice ?? errors.global?.[0]?.message ?? null;
    const signUpHref = returnTo
        ? `/sign-up?redirect_url=${encodeURIComponent(returnTo)}`
        : "/sign-up";

    if (step === "code") {
        return (
            <AuthShell
                title="Check your email"
                description={
                    <>
                        We sent a 6-digit code to <span className="text-foreground">{email}</span>.
                    </>
                }
                footer={
                    <>
                        Didn&apos;t get it?{" "}
                        <TextButton onClick={() => signIn.mfa.sendEmailCode()} disabled={busy}>
                            Send a new code
                        </TextButton>
                    </>
                }
            >
                <form onSubmit={onCode} className="space-y-5">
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
                    <SubmitButton busy={busy}>Verify and sign in</SubmitButton>
                </form>
            </AuthShell>
        );
    }

    return (
        <AuthShell
            title="Sign in"
            description="Welcome back. Sign in to follow your requests and donations."
            footer={
                <>
                    New to Haema?{" "}
                    <Link
                        href={signUpHref}
                        className="rounded font-medium text-primary underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        Create an account
                    </Link>
                </>
            }
        >
            <SocialButtons onSelect={withProvider} disabled={busy} />
            <Divider />
            <form onSubmit={onCredentials} className="space-y-5">
                <FormError message={globalError} />
                <Field
                    label="Email address"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={errors.fields.identifier?.message}
                />
                <Field
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={errors.fields.password?.message}
                />
                <SubmitButton busy={busy}>Sign in</SubmitButton>
            </form>
        </AuthShell>
    );
}

