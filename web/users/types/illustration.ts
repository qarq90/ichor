import type { ILLUSTRATION_FILES, ILLUSTRATION_SETS } from "@/data/illustrations";

/** One illustration, by the short name in its file name (e.g. "doctor"). */
export type IllustrationName = keyof typeof ILLUSTRATION_FILES;

/** A group of illustrations that one is picked from at random (e.g. "empty"). */
export type IllustrationSet = keyof typeof ILLUSTRATION_SETS;
