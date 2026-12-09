"use client";

import { useState, type ReactNode } from "react";
import { useClerk, useReverification, useSession, useUser } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Link2, LoaderCircle, Mail, Monitor, Smartphone, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { NotConnected } from "@/components/not-connected/not-connected";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_DISPLAY_SETTINGS } from "@/data/display";
import { SOCIAL_PROVIDERS } from "@/data/social-providers";
import { useDisplaySettings } from "@/hooks/use-display-settings";
import { formatDate, formatTime } from "@/lib/format";
import type { SocialStrategy } from "@/types/auth";
import { ConfirmDialog } from "./confirm-dialog";
import { Section } from "./section";
import { SettingsSkeleton } from "./settings-skeleton";

/** Settings → Account (spec §3.4): sign-in methods and sessions through Clerk, then delete. */
export function AccountSettings() {
    const { isLoaded, user } = useUser();
    if (!isLoaded || !user) return <SettingsSkeleton />;
    return (
        <>
            <SignInMethods />
            <ConnectedAccounts />
            <ActiveSessions />
            <DeleteAccount />
        </>
    );
}

function useLoadedUser() {
    const { user } = useUser();
    if (!user) throw new Error("AccountSettings renders these only once the user has loaded.");
    return user;
}

function SignInMethods() {
    const user = useLoadedUser();
    const clerk = useClerk();
    const email = user.primaryEmailAddress?.emailAddress;

    return (
        <Section title="Sign-in" description="How you sign in to Haema. Changes open Clerk's secure account window.">
            <ul className="divide-y">
                <MethodRow
                    icon={<Mail aria-hidden="true" />}
                    name="Email"
                    detail={email ?? "No email address"}
                    action={
                        <Button variant="outline" size="sm" onClick={() => clerk.openUserProfile()}>
                            Change
                        </Button>
                    }
                />
                <MethodRow
                    icon={<KeyRound aria-hidden="true" />}
                    name="Password"
                    detail={user.passwordEnabled ? "Set" : "Not set. You sign in with a connected account."}
                    action={
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => clerk.openUserProfile()}
                        >
                            {user.passwordEnabled ? "Change" : "Add password"}
                        </Button>
                    }
                />
            </ul>
        </Section>
    );
}

function ConnectedAccounts() {
    const user = useLoadedUser();
    /** The provider being disconnected, e.g. "google". */
    const [disconnecting, setDisconnecting] = useState<string | null>(null);
    // Only finished connections count; an abandoned "Connect" leaves an unverified account.
    const verified = user.externalAccounts.filter((a) => a.verification?.status === "verified");
    const signInMethods = (user.passwordEnabled ? 1 : 0) + verified.length;

    // The providers Haema offers, then any other the account is already connected to
    // (e.g. one used before it was taken off the sign-in page), so it can still be removed.
    const offered = SOCIAL_PROVIDERS.map(({ strategy, name, Icon }) => ({
        provider: strategy.replace("oauth_", ""),
        strategy: strategy as SocialStrategy | null,
        name,
        icon: <Icon />,
    }));
    const rows = [
        ...offered,
        ...verified
            .filter((a) => !offered.some((o) => o.provider === a.provider))
            .map((a) => ({
                provider: a.provider as string,
                strategy: null,
                // Clerk says e.g. "Github Account"; the list already says these are accounts.
                name: a.providerTitle().replace(/ account$/i, "") || a.provider,
                icon: <Link2 aria-hidden="true" />,
            })),
    ];

    const connect = useMutation({
        mutationFn: async (strategy: SocialStrategy) => {
            const account = await user.createExternalAccount({
                strategy,
                redirectUrl: window.location.href,
            });
            const next = account.verification?.externalVerificationRedirectURL;
            if (!next) throw new Error("No redirect from the provider");
            window.location.assign(next.toString());
        },
        onError: () => toast.error("We couldn't start connecting that account. Try again."),
    });

    function accountFor(provider: string) {
        return verified.find((account) => account.provider === provider);
    }

    const destroy = useReverification((provider: string) => accountFor(provider)?.destroy());
    const disconnect = useMutation({
        mutationFn: async (provider: string) => {
            await destroy(provider);
            await user.reload();
        },
        onSuccess: () => toast.success("Account disconnected"),
        onError: () => toast.error("We couldn't disconnect that account. Try again."),
    });

    const pending = disconnecting && rows.find((r) => r.provider === disconnecting);

    return (
        <Section title="Connected accounts" description="Sign in with Google, Apple or Facebook as well as, or instead of, a password.">
            <ul className="divide-y">
                {rows.map(({ provider, strategy, name, icon }) => {
                    const account = accountFor(provider);
                    const onlyMethod = !!account && signInMethods <= 1;
                    const busy =
                        (connect.isPending && connect.variables === strategy) ||
                        (disconnect.isPending && disconnect.variables === provider);
                    return (
                        <MethodRow
                            key={provider}
                            icon={icon}
                            name={name}
                            detail={
                                account
                                    ? onlyMethod
                                        ? "Your only way to sign in. Add a password or another sign-in first."
                                        : `Connected${account.emailAddress ? ` as ${account.emailAddress}` : ""}`
                                    : "Not connected"
                            }
                            action={
                                <Button
                                    variant={account ? "ghost" : "outline"}
                                    size="sm"
                                    disabled={busy || onlyMethod}
                                    onClick={() => {
                                        if (account) setDisconnecting(provider);
                                        else if (strategy) connect.mutate(strategy);
                                    }}
                                >
                                    {busy && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                                    {account ? "Disconnect" : "Connect"}
                                </Button>
                            }
                        />
                    );
                })}
            </ul>

            <ConfirmDialog
                open={!!pending}
                onOpenChange={(open) => !open && setDisconnecting(null)}
                title={`Disconnect ${pending ? pending.name : ""}?`}
                confirmLabel={`Disconnect ${pending ? pending.name : ""}`}
                destructive
                onConfirm={() => {
                    if (disconnecting) disconnect.mutate(disconnecting);
                    setDisconnecting(null);
                }}
            >
                <p>You won&apos;t be able to sign in with it any more. You can connect it again later.</p>
            </ConfirmDialog>
        </Section>
    );
}

function ActiveSessions() {
    const user = useLoadedUser();
    const { session: current } = useSession();
    const queryClient = useQueryClient();
    const display = useDisplaySettings() ?? DEFAULT_DISPLAY_SETTINGS;
    const [confirmAll, setConfirmAll] = useState(false);
    const sessionsKey = ["clerk", "sessions", user.id];

    const sessions = useQuery({
        queryKey: sessionsKey,
        queryFn: () => user.getSessions(),
    });

    const revokeMany = useReverification(async (ids: string[]) => {
        const list = sessions.data ?? [];
        await Promise.all(list.filter((s) => ids.includes(s.id)).map((s) => s.revoke()));
    });
    const signOut = useMutation({
        mutationFn: (ids: string[]) => revokeMany(ids),
        onSuccess: (_, ids) =>
            toast.success(ids.length > 1 ? "Signed out of your other devices" : "Signed out of that device"),
        onError: () => toast.error("We couldn't sign that device out. Try again."),
        onSettled: () => queryClient.invalidateQueries({ queryKey: sessionsKey }),
    });

    const others = (sessions.data ?? []).filter((s) => s.id !== current?.id);
    // This device first, then the most recently active.
    const ordered = [...(sessions.data ?? [])].sort(
        (a, b) =>
            Number(b.id === current?.id) - Number(a.id === current?.id) ||
            b.lastActiveAt.getTime() - a.lastActiveAt.getTime(),
    );

    return (
        <Section
            title="Where you're signed in"
            description="Locations are approximate, based on the network."
            action={
                others.length > 0 && (
                    <Button variant="outline" size="sm" onClick={() => setConfirmAll(true)} disabled={signOut.isPending}>
                        Sign out of all other devices
                    </Button>
                )
            }
        >
            {sessions.isPending ? (
                <div className="space-y-3" aria-busy="true">
                    <Skeleton className="h-14 w-full" />
                    <Skeleton className="h-14 w-full" />
                </div>
            ) : sessions.isError ? (
                <p className="text-sm text-muted-foreground">
                    We couldn&apos;t load your devices.{" "}
                    <button type="button" onClick={() => void sessions.refetch()} className="cursor-pointer text-primary underline underline-offset-2">
                        Try again
                    </button>
                </p>
            ) : (
                <ul className="divide-y">
                    {ordered.map((session) => {
                        const activity = session.latestActivity;
                        const isThis = session.id === current?.id;
                        const Icon = activity?.isMobile ? Smartphone : Monitor;
                        const device = [activity?.browserName, activity?.deviceType].filter(Boolean).join(" on ") || "Unknown device";
                        const place = [activity?.city, activity?.country].filter(Boolean).join(", ");
                        const last = session.lastActiveAt;
                        return (
                            <li key={session.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                                    <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                                        {device}
                                        {isThis && <Badge variant="secondary">This device</Badge>}
                                    </p>
                                    <p className="mt-0.5 text-sm text-muted-foreground">
                                        {[place, `Last active ${formatDate(last, display.dateFormat)}, ${formatTime(last, display.timeFormat)}`]
                                            .filter(Boolean)
                                            .join(" · ")}
                                    </p>
                                </div>
                                {!isThis && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        disabled={signOut.isPending}
                                        onClick={() => signOut.mutate([session.id])}
                                    >
                                        Sign out
                                    </Button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            <ConfirmDialog
                open={confirmAll}
                onOpenChange={setConfirmAll}
                title="Sign out of all other devices?"
                confirmLabel="Sign out of other devices"
                onConfirm={() => {
                    signOut.mutate(others.map((s) => s.id));
                    setConfirmAll(false);
                }}
            >
                <p>
                    You&apos;ll stay signed in here. Everywhere else, you&apos;ll need to sign in again.
                </p>
            </ConfirmDialog>
        </Section>
    );
}

/** Deleting needs the API (spec D11), so the button stays off until it's connected. */
function DeleteAccount() {
    return (
        <Section
            title="Delete account"
            wideDescription
            description="Removes your profile, settings, notifications and sign-in. Your donation records stay with the blood banks, because they're medical records, but your name and contact details are removed from them. You can't undo this."
            className="border-destructive/40"
            footer={
                <Button variant="destructive" disabled>
                    <Trash2 aria-hidden="true" />
                    Delete my account
                </Button>
            }
        >
            <NotConnected description="Deleting an account cancels appointments and tells blood banks, so it needs the Haema API (not connected yet)." />
        </Section>
    );
}

function MethodRow({
    icon,
    name,
    detail,
    action,
}: {
    icon: ReactNode;
    name: string;
    detail: string;
    action: ReactNode;
}) {
    return (
        <li className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted [&_svg:not([class*='size-'])]:size-[18px]">
                {icon}
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium">{name}</p>
                <p className="mt-0.5 truncate text-sm text-muted-foreground">{detail}</p>
            </div>
            {action}
        </li>
    );
}
