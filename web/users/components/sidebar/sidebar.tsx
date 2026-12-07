"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, PanelLeft } from "lucide-react";
import { NAV_SECTIONS } from "@/data/navigation";
import type { NavLink } from "@/types/navigation";
import { LogoMark, LogoWordmark } from "./logo";
import { LogoutButton } from "./logout-button";
import { ThemeToggle } from "./theme-toggle";

function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

function isWithin(pathname: string | null, href: string) {
    if (!pathname) return false;
    return href === "/"
        ? pathname === "/"
        : pathname === href || pathname.startsWith(`${href}/`);
}

const rowBase =
    "flex h-8 min-w-0 items-center gap-2.5 rounded-lg text-[15px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60 text-foreground/70 hover:bg-accent hover:text-foreground";

function rowState(active: boolean) {
    return active && "bg-primary/10 text-primary";
}

function ItemLink({
    item,
    active,
    collapsed,
    className,
}: {
    item: NavLink;
    active: boolean;
    collapsed: boolean;
    className?: string;
}) {
    const Icon = item.icon;
    return (
        <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            title={collapsed ? item.label : undefined}
            className={cx(
                rowBase,
                rowState(active),
                collapsed ? "justify-center px-0" : "pl-2",
                "flex-1",
                className,
            )}
        >
            <Icon
                className="size-[18px] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
        </Link>
    );
}

/** One sidebar item; if it has sub-pages, a chevron shows and hides them. */
function NavItem({
    item,
    pathname,
    collapsed,
}: {
    item: NavLink;
    pathname: string | null;
    collapsed: boolean;
}) {
    const inItem = isWithin(pathname, item.href);
    // Open by default while you're in this section; once toggled, the user's choice wins.
    const [toggled, setToggled] = useState<boolean | null>(null);
    const open = toggled ?? inItem;
    const activeChild = item.children?.find((c) => isWithin(pathname, c.href));
    const hasChildren = !collapsed && !!item.children?.length;
    const listId = `subnav-${item.href.replace(/\W+/g, "-")}`;

    return (
        <li>
            <div className="relative flex">
                <ItemLink
                    item={item}
                    // The sub-link carries the highlight while it's visible.
                    active={inItem && !(hasChildren && open && activeChild)}
                    collapsed={collapsed}
                    className={hasChildren ? "pr-8" : undefined}
                />
                {hasChildren && (
                    <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-label={`${open ? "Hide" : "Show"} ${item.label} pages`}
                        onClick={() => setToggled(!open)}
                        className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-sidebar-foreground/45 outline-none hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                        <ChevronRight
                            className={cx(
                                "size-3.5 transition-transform duration-200",
                                open && "rotate-90",
                            )}
                            strokeWidth={2.25}
                        />
                    </button>
                )}
            </div>
            {hasChildren && open && (
                <ul id={listId} className="mt-0.5 space-y-0.5">
                    {item.children!.map((child) => {
                        const active = child === activeChild;
                        return (
                            <li key={child.href} className="flex">
                                <Link
                                    href={child.href}
                                    aria-current={active ? "page" : undefined}
                                    className={cx(
                                        "flex h-7 flex-1 items-center rounded-lg pl-9 text-[14px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60",
                                        active
                                            ? "bg-sidebar-foreground/10 font-medium"
                                            : "text-sidebar-foreground/70 hover:bg-sidebar-foreground/5 hover:text-sidebar-foreground",
                                    )}
                                >
                                    <span className="truncate">
                                        {child.label}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </li>
    );
}

/**
 * Sidebar in the style of a macOS source list: grouped sections, accent-coloured icons
 * and a soft highlight on the current page.
 * `pathname` is null while the real path is still loading (no item is highlighted then).
 */
export function SidebarView({ pathname }: { pathname: string | null }) {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <aside
            aria-label="Sidebar"
            // PageLayout reads this to give pages wider margins while the sidebar is narrow.
            data-collapsed={collapsed || undefined}
            className={cx(
                "sticky top-0 flex h-dvh shrink-0 flex-col bg-sidebar text-sidebar-foreground py-3 transition-[width] duration-200 border-foreground/10 border-r",
                collapsed ? "w-14 px-2" : "w-64 px-3",
            )}
        >
            <Link
                href="/"
                aria-label="Haema home"
                className={cx(
                    "flex h-10 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                    collapsed ? "justify-center" : "px-2",
                )}
            >
                {/* Collapsed: the filled mark. Open: the wordmark on its own. */}
                {collapsed ? <LogoMark /> : <LogoWordmark />}
            </Link>

            <nav
                aria-label="Main"
                className="mt-2 flex-1 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,var(--sidebar-foreground)_20%,transparent)_transparent]"
            >
                {NAV_SECTIONS.map((section, i) => (
                    <section key={section.title} aria-label={section.title}>
                        {!collapsed ? (
                            <h2
                                className={cx(
                                    "relative px-2 pb-1.5 text-sm font-semibold text-sidebar-foreground/45",
                                    i > 0 ? "pt-5" : "pt-2",
                                )}
                            >
                                {section.title}
                            </h2>
                        ) : (
                            <div
                                aria-hidden="true"
                                className={cx(
                                    "px-2 pb-1.5",
                                    i > 0 ? "pt-5" : "pt-2",
                                )}
                            >
                                <div
                                    className={cx(
                                        "h-5",
                                        "border-t border-foreground/10",
                                    )}
                                />
                            </div>
                        )}
                        <ul className="space-y-1">
                            {section.items.map((item) => (
                                <NavItem
                                    key={item.href}
                                    item={item}
                                    pathname={pathname}
                                    collapsed={collapsed}
                                />
                            ))}
                        </ul>
                    </section>
                ))}
            </nav>

            <div
                className={cx(
                    "mt-2 flex items-center gap-1",
                    // Collapsed, the rail is too narrow for two buttons side by side.
                    collapsed ? "flex-col" : "px-1",
                )}
            >
                <button
                    type="button"
                    onClick={() => setCollapsed((c) => !c)}
                    aria-label={
                        collapsed
                            ? "Show sidebar labels"
                            : "Hide sidebar labels"
                    }
                    aria-pressed={collapsed}
                    className="flex size-8 items-center justify-center rounded-lg cursor-pointer text-foreground/70 hover:bg-accent hover:text-foreground outline-none hover:bg-sidebar-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                    <PanelLeft className="size-[19px]" strokeWidth={1.75} />
                </button>
                <ThemeToggle className="flex size-8 items-center justify-center rounded-lg cursor-pointer text-foreground/70 hover:bg-accent hover:text-foreground outline-none hover:bg-sidebar-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/60" />
                <LogoutButton className="flex size-8 items-center justify-center rounded-lg cursor-pointer text-foreground/70 hover:bg-accent hover:text-foreground outline-none hover:bg-sidebar-foreground/5 focus-visible:ring-2 focus-visible:ring-primary/60" />
            </div>
        </aside>
    );
}

/** Reads the current path to highlight the active item. Must sit inside <Suspense> (see AppSidebar). */
export function Sidebar() {
    const pathname = usePathname();
    return <SidebarView pathname={pathname} />;
}
