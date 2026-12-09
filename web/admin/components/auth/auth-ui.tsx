"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { SOCIAL_PROVIDERS } from "@/data/social-providers";
import type { SocialStrategy } from "@/types/auth";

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
            <Label htmlFor={id}>{label}</Label>
            {isPassword ? (
                <InputGroup className="mt-1.5">
                    <InputGroupInput
                        id={id}
                        type={shown ? "text" : "password"}
                        aria-invalid={!!error}
                        aria-describedby={error ? errorId : undefined}
                        {...input}
                    />
                    <InputGroupAddon align="inline-end">
                        <InputGroupButton
                            size="icon-sm"
                            onClick={() => setShown((s) => !s)}
                            aria-label={shown ? "Hide password" : "Show password"}
                        >
                            {shown ? (
                                <EyeOff className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            ) : (
                                <Eye className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                            )}
                        </InputGroupButton>
                    </InputGroupAddon>
                </InputGroup>
            ) : (
                <Input
                    id={id}
                    type={type}
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    className="mt-1.5"
                    {...input}
                />
            )}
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
