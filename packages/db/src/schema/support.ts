import { index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { baseColumns } from "./columns";
import { contactMessageStatus, contactTopic } from "./enums";
import { users } from "./users";

/**
 * Messages sent from the Contact page. The text may mention health details, so it is read
 * only by the team and never logged; name and email are kept to reply.
 */
export const contactMessages = pgTable(
    "contact_messages",
    {
        ...baseColumns,
        /** Set when the sender was signed in; kept if the account is deleted later. */
        userId: uuid().references(() => users.id, { onDelete: "set null" }),
        name: text().notNull(),
        email: text().notNull(),
        topic: contactTopic().notNull(),
        subject: text().notNull(),
        message: text().notNull(),
        status: contactMessageStatus().notNull().default("new"),
    },
    (t) => [index().on(t.status, t.createdAt), index().on(t.userId)],
);
