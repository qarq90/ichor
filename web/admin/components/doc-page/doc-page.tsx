import type { ReactNode } from "react";
import {
    PageOutline,
    type OutlineGroup,
} from "@/components/page-outline/page-outline";

export type DocSection = {
    /** Anchor id, used in the URL (e.g. /terms#accounts). */
    id: string;
    title: string;
    /** Sections that share a group are listed under that heading (e.g. FAQ categories). */
    group?: string;
    content: ReactNode;
};

function toOutline(sections: DocSection[]): OutlineGroup[] {
    const groups: OutlineGroup[] = [];
    for (const s of sections) {
        const last = groups.at(-1);
        if (last && last.title === s.group)
            last.items.push({ id: s.id, label: s.title });
        else
            groups.push({
                title: s.group,
                items: [{ id: s.id, label: s.title }],
            });
    }
    return groups;
}

// Phones have a 56px sticky top bar, so jumps there stop lower.
const sectionScroll = "scroll-mt-20 md:scroll-mt-6";

/**
 * Long-form page (terms, privacy, FAQ, about): the text in a readable column, with a
 * bookmark outline of its sections on the right. A group is a heading of its own (h2),
 * with its sections (h3) beneath it.
 */
export function DocPage({
    title,
    intro,
    updated,
    sections,
}: {
    title: string;
    intro?: ReactNode;
    updated?: string;
    sections: DocSection[];
}) {
    return (
        <div className="flex flex-1">
            <PageOutline title={title} groups={toOutline(sections)} />
            <main
                id="main"
                className="min-w-0 flex-1 py-10 sm:px-4 lg:px-16 lg:py-14"
            >
                {/* ~70 characters a line: comfortable reading length. */}
                <article className="mx-auto max-w-6xl">
                    <header className="pb-2">
                        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                            {title}
                        </h1>
                        {updated && (
                            <p className="mt-3 text-sm text-foreground/55">
                                Last updated {updated}
                            </p>
                        )}
                        {intro && (
                            <div className="mt-5 text-[17px] leading-7 text-foreground/75">
                                {intro}
                            </div>
                        )}
                    </header>
                    {sections.map((s, i) => {
                        const startsGroup =
                            !!s.group && s.group !== sections[i - 1]?.group;
                        const Heading = s.group ? "h3" : "h2";
                        return (
                            <section
                                key={s.id}
                                id={s.id}
                                className={sectionScroll}
                            >
                                {startsGroup && (
                                    <h2 className="mt-12 border-t border-foreground/10 pt-10 text-2xl font-semibold tracking-tight text-primary">
                                        {s.group}
                                    </h2>
                                )}
                                <Heading
                                    className={
                                        s.group
                                            ? "pt-7 text-lg font-semibold tracking-tight"
                                            : "pt-10 text-xl font-semibold tracking-tight"
                                    }
                                >
                                    {s.title}
                                </Heading>
                                <div className="doc-prose mt-2">
                                    {s.content}
                                </div>
                            </section>
                        );
                    })}
                </article>
            </main>
        </div>
    );
}
