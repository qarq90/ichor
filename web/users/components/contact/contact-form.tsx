"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth, useUser } from "@clerk/nextjs";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ArrowRight, ArrowUpRight, CircleCheck, Clock, LoaderCircle, Siren } from "lucide-react";
import {
    CONTACT_MESSAGE_MAX,
    contactMessageSchema,
    guestContactMessageSchema,
    type ContactMessageInput,
} from "@haema/shared";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_LINKS, CONTACT_REPLY_TIME, CONTACT_TOPIC_OPTIONS } from "@/data/contact";
import { ApiError, ApiNotConnectedError } from "@/lib/api/client";
import { useSendContactMessage } from "@/lib/queries/contact";

/** The Contact page: who we are and where else to go on the left, the message form on the right. */
export function ContactPage() {
    return (
        // Columns follow this column's width, which changes with the Settings nav and the sidebar.
        <div className="@container">
            <div className="grid gap-10 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @4xl:gap-14">
                <Info />
                <MessageCard />
            </div>
        </div>
    );
}

function Info() {
    return (
        <div className="flex flex-col gap-8 @2xl:sticky @2xl:top-8 @2xl:self-start">
            <div>
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Write to the Haema team</h2>
                <p className="mt-3 max-w-md text-[15px] leading-7 text-muted-foreground">
                    Questions about your account, donating, a request or a blood bank. A person reads every
                    message.
                </p>
                <p className="mt-4 flex items-center gap-2 text-sm font-medium">
                    <Clock className="size-4 text-primary" aria-hidden="true" />
                    {CONTACT_REPLY_TIME}
                </p>
            </div>

            {/* Email can't help in an emergency, so this comes before anything else. */}
            <section aria-labelledby="contact-urgent" className="rounded-2xl border border-primary/40 bg-primary/5 p-5">
                <h3 id="contact-urgent" className="flex items-center gap-2 font-semibold">
                    <Siren className="size-4 text-primary" aria-hidden="true" />
                    Need blood now?
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    Don&apos;t wait for a reply. Raise a request so nearby donors and banks see it straight
                    away. In a medical emergency, call{" "}
                    <a href="tel:112" className="font-medium text-foreground underline underline-offset-2">
                        112
                    </a>
                    .
                </p>
                <Button asChild size="sm" className="mt-4">
                    <Link href="/requests">
                        Raise a request
                        <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
            </section>

            <nav aria-label="Other help">
                <p className="text-sm text-muted-foreground">You might find the answer here first</p>
                <ul className="mt-3 divide-y">
                    {CONTACT_LINKS.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="group flex items-center justify-between gap-3 py-3 text-[15px] font-medium"
                            >
                                <span>
                                    {l.title}
                                    <span className="block text-sm font-normal text-muted-foreground">{l.hint}</span>
                                </span>
                                <ArrowUpRight
                                    className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                                    aria-hidden="true"
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}

function MessageCard() {
    const { isLoaded, isSignedIn } = useAuth();
    const [sent, setSent] = useState<{ id: string } | null>(null);

    return (
        <section
            aria-label="Send a message"
            className="@container flex flex-col rounded-3xl border bg-card p-5 text-card-foreground sm:p-8"
        >
            {!isLoaded ? (
                <Skeleton className="h-[30rem] w-full rounded-2xl" />
            ) : sent ? (
                <Sent id={sent.id} onAnother={() => setSent(null)} />
            ) : (
                // Remount on sign-in or sign-out so the right fields and rules apply.
                <MessageForm key={String(isSignedIn)} signedIn={!!isSignedIn} onSent={setSent} />
            )}
        </section>
    );
}

function MessageForm({ signedIn, onSent }: { signedIn: boolean; onSent: (sent: { id: string }) => void }) {
    const { user } = useUser();
    const send = useSendContactMessage();
    const form = useForm<ContactMessageInput>({
        resolver: zodResolver(signedIn ? contactMessageSchema : guestContactMessageSchema),
        defaultValues: { subject: "", message: "", ...(signedIn ? {} : { name: "", email: "" }) },
    });
    const length = useWatch({ control: form.control, name: "message" })?.length ?? 0;
    const email = user?.primaryEmailAddress?.emailAddress;

    function onSubmit(values: ContactMessageInput) {
        send.mutate(values, {
            onSuccess: (saved) => onSent({ id: saved.id }),
            onError: (error) =>
                toast.error(
                    error instanceof ApiNotConnectedError
                        ? "Messages can't be sent until Haema's service is connected."
                        : error instanceof ApiError && error.status === 429
                          ? "You've sent a few messages already. Try again in a few minutes."
                          : "We couldn't send your message. Try again.",
                ),
        });
    }

    return (
        <Form {...form}>
            {/* The message box takes the spare height, so the card fills the column beside it. */}
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-1 flex-col gap-6">
                <FormField
                    control={form.control}
                    name="topic"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>What&apos;s it about?</FormLabel>
                            <Select value={field.value ?? ""} onValueChange={field.onChange}>
                                <FormControl>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Choose a topic" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {CONTACT_TOPIC_OPTIONS.map((t) => (
                                        <SelectItem key={t.value} value={t.value}>
                                            {t.title}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {signedIn ? (
                    <p className="text-sm text-muted-foreground">
                        We&apos;ll reply to{" "}
                        <span className="font-medium text-foreground">{email ?? "your account email"}</span>.
                    </p>
                ) : (
                    <div className="grid items-start gap-6 @sm:grid-cols-2">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Your name</FormLabel>
                                    <FormControl>
                                        <Input autoComplete="name" {...field} value={field.value ?? ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input type="email" autoComplete="email" {...field} value={field.value ?? ""} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                )}

                <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <FormControl>
                                <Input placeholder="In a few words" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                        <FormItem className="flex-1 grid-rows-[auto_1fr]">
                            <div className="flex items-baseline justify-between gap-3">
                                <FormLabel>Message</FormLabel>
                                <span
                                    className={
                                        length > CONTACT_MESSAGE_MAX
                                            ? "text-xs text-destructive tabular-nums"
                                            : "text-xs text-muted-foreground tabular-nums"
                                    }
                                >
                                    {length} / {CONTACT_MESSAGE_MAX}
                                </span>
                            </div>
                            <FormControl>
                                <Textarea rows={7} className="h-full min-h-44 resize-none field-sizing-fixed" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                    {!signedIn && (
                        <p className="text-sm text-muted-foreground">Your email is only used to reply to you.</p>
                    )}
                    <Button type="submit" size="lg" disabled={send.isPending} className="ml-auto">
                        {send.isPending && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                        Send message
                    </Button>
                </div>
            </form>
        </Form>
    );
}

function Sent({ id, onAnother }: { id: string; onAnother: () => void }) {
    return (
        <div role="status" className="flex min-h-80 flex-col items-start justify-center gap-4">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
                <CircleCheck className="size-6 text-primary" aria-hidden="true" />
            </span>
            <p className="text-2xl font-semibold tracking-tight">Thanks, we&apos;ve got it.</p>
            <p className="max-w-md text-[15px] leading-7 text-muted-foreground">
                {CONTACT_REPLY_TIME} If you write again about the same thing, mention reference{" "}
                <span className="rounded-md border px-1.5 py-0.5 font-mono text-sm text-foreground">
                    {id.slice(0, 8).toUpperCase()}
                </span>
                .
            </p>
            <Button variant="outline" onClick={onAnother}>
                Send another message
            </Button>
        </div>
    );
}
