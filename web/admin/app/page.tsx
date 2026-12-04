import Link from "next/link";
import {
    ArrowLeftRight,
    ArrowRight,
    BellRing,
    Building2,
    ClipboardCheck,
    Droplet,
    MapPin,
    ShieldCheck,
    Tent,
    type LucideIcon,
} from "lucide-react";

const QUICK_LINKS: { label: string; text: string; href: string; icon: LucideIcon }[] = [
    {
        label: "Find a blood bank",
        text: "See live stock by blood group near you.",
        href: "/blood-banks",
        icon: MapPin,
    },
    {
        label: "Donation camps",
        text: "Find a camp and book a time slot.",
        href: "/camps",
        icon: Tent,
    },
    {
        label: "Can I donate?",
        text: "A quick check before you book.",
        href: "/eligibility",
        icon: ClipboardCheck,
    },
    {
        label: "Compatibility",
        text: "Which blood groups can give to which.",
        href: "/compatibility",
        icon: ArrowLeftRight,
    },
];

const STEPS: { title: string; text: string; icon: LucideIcon }[] = [
    {
        title: "Raise a request",
        text: "Add the patient's details and the hospital's requisition slip.",
        icon: Droplet,
    },
    {
        title: "Donors are alerted",
        text: "Compatible donors in the same city hear about it straight away.",
        icon: BellRing,
    },
    {
        title: "The blood bank verifies",
        text: "Staff check the request and reserve or issue units from stock.",
        icon: Building2,
    },
];

export default function HomePage() {
    return (
        <main id="main" className="flex-1 px-5 py-12 sm:px-10 lg:px-14 lg:py-20">
            <div className="mx-auto max-w-5xl">
                <section className="max-w-2xl">
                    <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
                        Blood, when it&apos;s needed.
                    </h1>
                    <p className="mt-5 text-lg leading-8 text-foreground/70">
                        Haema connects blood donors, people who need blood and blood banks in real
                        time, so the right unit or the right donor is found sooner.
                    </p>
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                        <Link
                            href="/requests/new"
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                            Request blood
                            <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
                        </Link>
                        <Link
                            href="/donate"
                            className="inline-flex h-11 items-center justify-center rounded-full border border-foreground/15 px-6 text-[15px] font-medium outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                            Become a donor
                        </Link>
                    </div>
                </section>

                <section aria-labelledby="quick-links" className="mt-20">
                    <h2 id="quick-links" className="text-xl font-semibold tracking-tight">
                        Get started
                    </h2>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {QUICK_LINKS.map(({ label, text, href, icon: Icon }) => (
                            <li key={href} className="flex">
                                <Link
                                    href={href}
                                    className="group flex flex-1 flex-col rounded-2xl border border-foreground/10 p-5 outline-none transition-colors hover:border-foreground/20 hover:bg-foreground/[.03] focus-visible:ring-2 focus-visible:ring-primary/60"
                                >
                                    <Icon
                                        className="size-5 text-foreground/55 transition-colors group-hover:text-primary"
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                    />
                                    <span className="mt-4 font-medium">{label}</span>
                                    <span className="mt-1 text-sm leading-6 text-foreground/60">
                                        {text}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="how-it-works" className="mt-20">
                    <h2 id="how-it-works" className="text-xl font-semibold tracking-tight">
                        How a request works
                    </h2>
                    <ol className="mt-5 grid gap-8 sm:grid-cols-3">
                        {STEPS.map(({ title, text, icon: Icon }, i) => (
                            <li key={title}>
                                <div className="flex items-center gap-3">
                                    <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                        <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                                    </span>
                                    <span className="text-sm text-foreground/50">Step {i + 1}</span>
                                </div>
                                <h3 className="mt-4 font-medium">{title}</h3>
                                <p className="mt-1 text-sm leading-6 text-foreground/60">{text}</p>
                            </li>
                        ))}
                    </ol>
                </section>

                <section className="mt-20 flex flex-col gap-4 rounded-2xl border border-foreground/10 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <ShieldCheck
                            className="mt-0.5 size-5 shrink-0 text-foreground/55"
                            strokeWidth={1.75}
                            aria-hidden="true"
                        />
                        <p className="text-sm leading-6 text-foreground/70">
                            Donors&apos; phone numbers and exact locations are never shown to other
                            users, and every uploaded document is encrypted.
                        </p>
                    </div>
                    <Link
                        href="/privacy"
                        className="shrink-0 text-sm font-medium text-primary underline-offset-2 hover:underline"
                    >
                        How we protect your data
                    </Link>
                </section>
            </div>
        </main>
    );
}
