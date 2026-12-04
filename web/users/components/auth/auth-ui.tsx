"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

/** The frame of a sign-in or sign-up screen: a heading, the form, and a line below it. */
export function AuthShell({
    title,
    description,
    footer,
    children,
}: {
    title: string;
    description?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="w-full max-w-3/10">
            <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
            {/* {description && (
                <p className="mt-2 text-[15px] leading-6 text-foreground/60">{description}</p>
            )} */}
            <div className="mt-8">{children}</div>
            {footer && <p className="mt-8 text-sm text-foreground/60">{footer}</p>}
        </div>
    );
}

const inputClass =
    "h-11 w-full rounded-xl border bg-transparent px-3.5 text-[15px] outline-none transition-colors placeholder:text-foreground/35 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25";

/** A labelled input with its error message underneath. Passwords get a show/hide button. */
export function Field({
    label,
    error,
    type = "text",
    ...input
}: {
    label: string;
    error?: string | null;
} & InputHTMLAttributes<HTMLInputElement>) {
    const id = useId();
    const errorId = `${id}-error`;
    const [shown, setShown] = useState(false);
    const isPassword = type === "password";

    return (
        <div>
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <div className="relative mt-1.5">
                <input
                    id={id}
                    type={isPassword && shown ? "text" : type}
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    className={cx(
                        inputClass,
                        isPassword && "pr-11",
                        error ? "border-primary" : "border-foreground/15",
                    )}
                    {...input}
                />
                {isPassword && (
                    <button
                        type="button"
                        onClick={() => setShown((s) => !s)}
                        aria-label={shown ? "Hide password" : "Show password"}
                        className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-foreground/45 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        {shown ? (
                            <EyeOff className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        ) : (
                            <Eye className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                    </button>
                )}
            </div>
            {error && (
                <p id={errorId} className="mt-1.5 text-[13px] text-primary">
                    {error}
                </p>
            )}
        </div>
    );
}

/** The form's main action, full width, with a spinner while Clerk is working. */
export function SubmitButton({ busy, children }: { busy?: boolean; children: ReactNode }) {
    return (
        <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default disabled:opacity-60"
        >
            {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    );
}

/** The sign-in providers offered, in display order. Each must be enabled in Clerk's dashboard. */
export const SOCIAL_PROVIDERS = [
    { strategy: "oauth_google", name: "Google", Icon: GoogleIcon },
    { strategy: "oauth_apple", name: "Apple", Icon: AppleIcon },
    { strategy: "oauth_facebook", name: "Facebook", Icon: FacebookIcon },
] as const;

export type SocialStrategy = (typeof SOCIAL_PROVIDERS)[number]["strategy"];

/** One outlined button per provider, side by side. */
export function SocialButtons({
    onSelect,
    disabled,
}: {
    onSelect: (strategy: SocialStrategy) => void;
    disabled?: boolean;
}) {
    return (
        <div className="grid grid-cols-3 gap-2.5">
            {SOCIAL_PROVIDERS.map(({ strategy, name, Icon }) => (
                <button
                    key={strategy}
                    type="button"
                    onClick={() => onSelect(strategy)}
                    disabled={disabled}
                    aria-label={`Continue with ${name}`}
                    title={`Continue with ${name}`}
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-foreground/15 px-3 text-sm font-medium outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-default disabled:opacity-60"
                >
                    <Icon />
                    <span aria-hidden="true">{name}</span>
                </button>
            ))}
        </div>
    );
}

/** A small text button, e.g. "Resend code". */
export function TextButton({
    onClick,
    disabled,
    children,
}: {
    onClick: () => void;
    disabled?: boolean;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="cursor-pointer rounded font-medium text-primary underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-default disabled:opacity-60"
        >
            {children}
        </button>
    );
}

export function Divider() {
    return (
        <div className="my-6 flex items-center gap-3 text-[13px] text-foreground/45">
            <span className="h-px flex-1 bg-foreground/10" />
            or
            <span className="h-px flex-1 bg-foreground/10" />
        </div>
    );
}

/** An error that belongs to the whole form rather than one field. */
export function FormError({ message }: { message?: string | null }) {
    if (!message) return null;
    return (
        <p role="alert" className="rounded-xl bg-primary/10 px-3.5 py-2.5 text-sm text-primary">
            {message}
        </p>
    );
}

/** Google's "G", drawn in its brand colours as Google's sign-in guidelines ask. */
function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
            <path
                fill="#4285F4"
                d="M23.5 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.55-5.17 3.55-8.87Z"
            />
            <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.11-6.71-4.94H1.29v3.09A12 12 0 0 0 12 24Z"
            />
            <path
                fill="#FBBC05"
                d="M5.29 14.3a7.2 7.2 0 0 1 0-4.6V6.61h-4a12 12 0 0 0 0 10.78l4-3.09Z"
            />
            <path
                fill="#EA4335"
                d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.98 11.98 0 0 0 1.29 6.61l4 3.09C6.24 6.86 8.88 4.75 12 4.75Z"
            />
        </svg>
    );
}

/** Apple's logo. It follows the text colour, so it stays visible in light and dark. */
function AppleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true">
            <path d="M16.37 12.73c-.02-2.3 1.88-3.41 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.83-3.49.83-.72 0-1.83-.81-3.01-.79-1.55.02-2.98.9-3.77 2.28-1.61 2.79-.41 6.92 1.16 9.18.77 1.11 1.68 2.35 2.88 2.31 1.16-.05 1.59-.75 2.99-.75 1.39 0 1.79.75 3.01.72 1.24-.02 2.03-1.13 2.79-2.24.88-1.28 1.24-2.53 1.26-2.59-.03-.01-2.42-.93-2.44-3.69ZM14.07 5.98c.64-.78 1.07-1.85.95-2.93-.92.04-2.04.61-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.08-.52 2.72-1.31Z" />
        </svg>
    );
}

/** Facebook's logo in its brand blue. */
function FacebookIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
            <circle cx="12" cy="12" r="12" fill="#1877F2" />
            <path
                fill="#fff"
                d="M16.67 15.47 17.2 12h-3.33V9.75c0-.95.47-1.88 1.95-1.88h1.51V4.92s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H7.08v3.47h3.04V24a12.1 12.1 0 0 0 3.75 0v-8.53h2.8Z"
            />
        </svg>
    );
}
