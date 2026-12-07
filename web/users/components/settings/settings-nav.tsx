"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SETTINGS_ABOUT_LINKS, SETTINGS_NAV } from "@/data/settings";
import { cn } from "@/lib/utils";
import type { SettingsNavItem } from "@/types/settings";

/** The Settings tabs: a row on small screens, a column beside the section on large ones. */
export function SettingsNav() {
    const pathname = usePathname();
    return <SettingsNavView pathname={pathname} />;
}

/** The tabs for a known path; `null` highlights nothing (used while the path loads). */
export function SettingsNavView({ pathname }: { pathname: string | null }) {
    return (
        // Two groups: a row each on small screens, one column on large ones.
        <nav aria-label="Settings" className="flex flex-col gap-2 lg:gap-0">
            <NavList items={SETTINGS_NAV} pathname={pathname} label="Settings sections" />
            {/* A divider between the sections and the pages about Haema. */}
            <div aria-hidden="true" className="mx-2 h-px bg-transparent lg:my-3" />
            <p className="hidden relative px-2 pb-1.5 text-sm font-semibold text-sidebar-foreground/45 lg:block">Haema</p>
            <NavList items={SETTINGS_ABOUT_LINKS} pathname={pathname} label="About Haema" wrap />
        </nav>
    );
}

function NavList({
    items,
    pathname,
    label,
    wrap = false,
}: {
    items: readonly SettingsNavItem[];
    pathname: string | null;
    label: string;
    /** On small screens, wrap onto more lines instead of scrolling sideways. */
    wrap?: boolean;
}) {
    return (
        <ul
            aria-label={label}
            className={cn(
                "-mx-1 flex gap-1 px-1 lg:mx-0 lg:flex-col lg:px-0",
                wrap ? "flex-wrap" : "overflow-x-auto [scrollbar-width:none] lg:overflow-visible",
            )}
        >
            {items.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                    <li key={href} className="shrink-0">
                        <Link
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex h-8 min-w-0 items-center gap-2.5 rounded-lg px-2 text-[15px] whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60",
                                active
                                    ? "bg-primary/10 text-primary"
                                    : "text-foreground/70 hover:bg-accent hover:text-foreground",
                            )}
                        >
                            <Icon className="size-[18px] shrink-0" strokeWidth={1.75} aria-hidden="true" />
                            {label}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
