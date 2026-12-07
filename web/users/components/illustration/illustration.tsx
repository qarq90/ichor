import { Suspense } from "react";
import { io } from "next/cache";
import { ILLUSTRATION_FILES, ILLUSTRATION_SETS } from "@/data/illustrations";
import type { IllustrationName, IllustrationSet } from "@/types/illustration";

// Bundled at build time (see the `?raw` rule in next.config.ts), so no file is read at runtime.
const SOURCES = import.meta.glob<string>("../../public/illustrations/*.svg", {
    query: "?raw",
    import: "default",
    eager: true,
});
const cache = new Map<IllustrationName, string>();

/**
 * Reads an illustration's markup once and drops its fixed size and undraw's credit
 * attributes, so it scales with its container and stays hidden from screen readers.
 */
function markup(name: IllustrationName): string {
    let svg = cache.get(name);
    if (svg === undefined) {
        const source = SOURCES[`../../public/illustrations/${ILLUSTRATION_FILES[name]}`];
        if (source === undefined)
            throw new Error(`Missing illustration: ${ILLUSTRATION_FILES[name]}`);
        svg = source
            .replace(/<\?xml[^>]*>/, "")
            .replace(/<svg\b[^>]*>/, (tag) =>
                tag
                    .replace(/\s(width|height|role|artist|source)="[^"]*"/g, "")
                    .replace(
                        />$/,
                        ' aria-hidden="true" focusable="false" class="size-full">',
                    ),
            );
        cache.set(name, svg);
    }
    return svg;
}

/**
 * One of Haema's illustrations, drawn inline. Their colours are `var(--background)`,
 * `var(--foreground)`, the red and skin tones, which only follow the theme when the SVG
 * is part of the page: an `<img>` of the same file would render black. Server-only.
 */
export function Illustration({
    name,
    className,
}: {
    name: IllustrationName;
    className?: string;
}) {
    return (
        <div
            className={className}
            dangerouslySetInnerHTML={{ __html: markup(name) }}
        />
    );
}

async function pickFrom(set: IllustrationSet): Promise<IllustrationName> {
    // Wait for the request, so each visit gets its own pick rather than one baked in at build.
    await io();
    const names = ILLUSTRATION_SETS[set];
    return names[Math.floor(Math.random() * names.length)];
}

async function RandomPick({
    set,
    className,
}: {
    set: IllustrationSet;
    className?: string;
}) {
    return <Illustration name={await pickFrom(set)} className={className} />;
}

/**
 * A random illustration from one of the sets in `data/illustrations.ts`, picked afresh on
 * each visit. Give it a fixed box (e.g. `aspect-4/3 w-52`): the pictures differ in shape,
 * and the empty box holds the space while the pick streams in.
 */
export function RandomIllustration({
    set,
    className,
}: {
    set: IllustrationSet;
    className?: string;
}) {
    return (
        <Suspense fallback={<div className={className} aria-hidden="true" />}>
            <RandomPick set={set} className={className} />
        </Suspense>
    );
}

/** Whether a value names a set of illustrations rather than one illustration. */
export function isIllustrationSet(value: string): value is IllustrationSet {
    return value in ILLUSTRATION_SETS;
}
