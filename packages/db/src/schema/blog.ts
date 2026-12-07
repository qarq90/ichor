import { index, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { at, baseColumns } from "./columns";
import { postStatus } from "./enums";
import { users } from "./users";

/** An article on the Blog, written by Haema's admins. */
export const blogPosts = pgTable(
    "blog_posts",
    {
        ...baseColumns,
        slug: text().notNull(),
        title: text().notNull(),
        excerpt: text().notNull(),
        /** Markdown. */
        body: text().notNull(),
        coverImageKey: text(),
        tags: text().array().notNull().default([]),
        authorId: uuid().references(() => users.id, { onDelete: "set null" }),
        status: postStatus().notNull().default("draft"),
        publishedAt: at(),
    },
    (t) => [uniqueIndex().on(t.slug), index().on(t.status, t.publishedAt)],
);
