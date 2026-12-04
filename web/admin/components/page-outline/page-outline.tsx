"use client";

import { useEffect, useRef, useState } from "react";

// Upper limit on how long a clicked item holds the highlight (covers browsers without
// the `scrollend` event).
const MAX_CLICK_LOCK_MS = 1500;

// A section becomes "current" once its heading is this close to the top of the screen.
// Jumps land 24px from the top (scroll-mt-6), comfortably inside this line.
const READING_LINE_PX = 100;

export type OutlineItem = {
    id: string;
    label: string;
};

export type OutlineGroup = {
    /** Optional heading above a run of items (e.g. an FAQ category). */
    title?: string;
    items: OutlineItem[];
};

function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

/**
 * Secondary sidebar for long pages: every section of the page as a bookmark link.
 * Clicking jumps to the section; the section being read is highlighted as you scroll.
 */
export function PageOutline({
    title,
    groups,
}: {
    title: string;
    groups: OutlineGroup[];
}) {
    const [activeId, setActiveId] = useState<string | null>(
        groups[0]?.items[0]?.id ?? null,
    );
    // After a click, the clicked item keeps the highlight until the jump's scroll finishes.
    // Otherwise sections passing by mid-scroll would steal it.
    const clickLockUntil = useRef(0);

    useEffect(() => {
        const sections = groups
            .flatMap((g) => g.items.map((i) => document.getElementById(i.id)))
            .filter((el): el is HTMLElement => el !== null);
        if (sections.length === 0) return;

        // Cheap enough to run on every scroll event: a handful of rect reads, and React
        // skips the render when the active id hasn't changed.
        const onScroll = () => {
            if (Date.now() < clickLockUntil.current) return;
            const atBottom =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 4;
            // The section being read is the last one whose heading has scrolled near the top.
            // At the very bottom, short final sections can't get that far.
            const line = READING_LINE_PX;
            const current = atBottom
                ? sections[sections.length - 1]!
                : (sections.findLast(
                      (el) => el.getBoundingClientRect().top <= line,
                  ) ?? sections[0]!);
            setActiveId(current.id);
        };
        // The jump has landed: release the click lock without moving the highlight.
        const onScrollEnd = () => {
            clickLockUntil.current = 0;
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("scrollend", onScrollEnd);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("scrollend", onScrollEnd);
        };
    }, [groups]);

    return (
        <nav
            aria-label={`${title} sections`}
            className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto py-4 pr-4 pl-2 [scrollbar-width:thin] lg:block xl:w-72"
        >
            <p className="px-3 pb-3 text-[13px] font-semibold text-foreground/45">
                On this page
            </p>
            {groups.map((group, gi) => (
                <div
                    key={group.title ?? gi}
                    className={gi > 0 ? "mt-5" : undefined}
                >
                    {group.title && (
                        <p className="px-3 pb-1 text-[13px] font-semibold text-foreground">
                            {group.title}
                        </p>
                    )}
                    <ul className="space-y-0.5">
                        {group.items.map((item) => {
                            const active = item.id === activeId;
                            return (
                                <li key={item.id} className="flex w-fit">
                                    <a
                                        href={`#${item.id}`}
                                        aria-current={
                                            active ? "location" : undefined
                                        }
                                        onClick={() => {
                                            clickLockUntil.current =
                                                Date.now() + MAX_CLICK_LOCK_MS;
                                            setActiveId(item.id);
                                        }}
                                        className={cx(
                                            "relative  flex min-h-7 flex-1 items-center rounded-lg py-1 px-3 text-[13.5px] leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/60",
                                            active
                                                ? "bg-sidebar-foreground/10 font-medium text-foreground"
                                                : "text-foreground/65 hover:bg-foreground/5 hover:text-foreground",
                                        )}
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}
