import type { ReactNode } from "react";
import { SettingsFrame } from "@/components/settings/settings-page";
import type { DocSection } from "@/types/doc";

// Phones have a 56px sticky top bar, so jumps there stop lower.
const sectionScroll = "scroll-mt-20 md:scroll-mt-6";

/**
 * Long-form page (terms, privacy, FAQ, about), laid out like Settings: the page's title on
 * top, the settings nav on the left and the text beside it. A group is a heading of its
 * own (h2), with its sections (h3) beneath it.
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
        <SettingsFrame heading={title}>
            {(updated || intro) && (
                <header>
                    {updated && (
                        <p className="text-sm text-foreground/55">Last updated {updated}</p>
                    )}
                    {intro && (
                        <div className="mt-3 text-lg leading-8 text-foreground/70 first:mt-0">
                            {intro}
                        </div>
                    )}
                </header>
            )}
            <article>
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
        </SettingsFrame>
    );
}
