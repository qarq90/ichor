import { boolean, index, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_common";
import { notificationTypeEnum, pushPlatformEnum } from "./enums";
import { users } from "./users";

export const notifications = pgTable(
  "notifications",
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: notificationTypeEnum().notNull(),
    // Never put patient names, phone numbers or exact locations here (CLAUDE.md §13).
    title: text().notNull(),
    body: text().notNull(),
    link: text(),
    entityId: uuid(),
    read: boolean().notNull().default(false),
    ...timestamps,
  },
  (t) => [index().on(t.userId, t.read), index().on(t.userId, t.createdAt)],
);

export const pushTokens = pgTable("push_tokens", {
  id: id(),
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  // One row per device token; re-registering moves it to the current user.
  token: text().notNull().unique(),
  platform: pushPlatformEnum().notNull(),
  ...timestamps,
});
