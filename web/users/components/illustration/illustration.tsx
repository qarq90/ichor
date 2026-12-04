import { Suspense } from "react";
import { io } from "next/cache";
import { ILLUSTRATION_SETS, type IllustrationSet } from "./illustration-sets";

/** The illustrations in public/illustrations, by the short name in their file name. */
const FILES = {
    "athletes-training": "undraw_athletes-training_koqa.svg",
    "dance-workout": "undraw_dance-workout_sowy.svg",
    doctor: "undraw_doctor_xq63.svg",
    "doctors-orders": "undraw_doctors-orders_a8sv.svg",
    doctors: "undraw_doctors_djoj.svg",
    "fitness-influencer-avatar": "undraw_fitness-influencer-avatar_04j0.svg",
    "fitness-stats": "undraw_fitness-stats_bd09.svg",
    "healthy-habit": "undraw_healthy-habit_2ata.svg",
    "indoor-bike": "undraw_indoor-bike_h658.svg",
    injured: "undraw_injured_0ynx.svg",
    "medical-care": "undraw_medical-care_7m9g.svg",
    "medical-representative": "undraw_medical-representative_k331.svg",
    "medical-research": "undraw_medical-research_pze7.svg",
    medicine: "undraw_medicine_hqqg.svg",
    meditation: "undraw_meditation_k4oa.svg",
    "morning-workout": "undraw_morning-workout_73u9.svg",
    "personal-training": "undraw_personal-training_jq54.svg",
    scientist: "undraw_scientist_5td0.svg",
    "stability-ball": "undraw_stability-ball_fxne.svg",
    "working-out": "undraw_working-out_6ksl.svg",
    yoga: "undraw_yoga_i399.svg",
} as const;

export type IllustrationName = keyof typeof FILES;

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
        const source = SOURCES[`../../public/illustrations/${FILES[name]}`];
        if (source === undefined)
            throw new Error(`Missing illustration: ${FILES[name]}`);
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
 * A random illustration from one of the sets in `illustration-sets.ts`, picked afresh on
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
