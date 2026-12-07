import type { ReactNode } from "react";

/** One section of a long-form page (terms, privacy, FAQ, about). */
export type DocSection = {
    /** Anchor id, used in the URL (e.g. /terms#accounts). */
    id: string;
    title: string;
    /** Sections that share a group are listed under that heading (e.g. FAQ categories). */
    group?: string;
    content: ReactNode;
};
