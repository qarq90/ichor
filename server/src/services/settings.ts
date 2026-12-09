import {
    DEFAULT_NOTIFICATION_SETTINGS,
    type DisplaySettings,
    type NotificationSettings,
    type PrivacySettings,
} from "@haema/shared";
import { eq, schema, sql } from "@haema/db";
import { AppError } from "../lib/app-error";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { auditLogs, userSettings, users } = schema;

type SettingsRow = typeof userSettings.$inferSelect;

async function findRow(userId: string): Promise<SettingsRow | undefined> {
    const [row] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return row;
}

/**
 * Writes part of a user's settings, creating the row on the first save. Notifications start
 * on the defaults; display stays null until the device's choices are sent.
 * `version` goes up on every save.
 */
async function upsert(
    userId: string,
    patch: Partial<Pick<SettingsRow, "notifications" | "display" | "contactSharing">>,
): Promise<SettingsRow> {
    const [row] = await db
        .insert(userSettings)
        .values({
            userId,
            notifications: DEFAULT_NOTIFICATION_SETTINGS,
            ...patch,
        })
        .onConflictDoUpdate({
            target: userSettings.userId,
            set: { ...patch, version: sql`${userSettings.version} + 1`, updatedAt: new Date() },
        })
        .returning();
    if (!row) throw new Error("Saving settings returned no row.");
    return row;
}

/** Settings → Notifications; the defaults until the user saves. */
export async function getNotificationSettings(clerkId: string): Promise<NotificationSettings> {
    const row = await findRow(await userIdFor(clerkId));
    return row?.notifications ?? DEFAULT_NOTIFICATION_SETTINGS;
}

export async function saveNotificationSettings(
    clerkId: string,
    settings: NotificationSettings,
): Promise<NotificationSettings> {
    const row = await upsert(await userIdFor(clerkId), { notifications: settings });
    return row.notifications;
}

/** Settings → Privacy: who sees the donor's phone once a bank confirms them. */
export async function getPrivacySettings(clerkId: string): Promise<PrivacySettings> {
    const row = await findRow(await userIdFor(clerkId));
    return { contactSharing: row?.contactSharing ?? "private" };
}

/**
 * Sharing a phone needs a verified number, checked here as well as in the page. The audit
 * entry names the action only; the number never goes in it.
 */
export async function savePrivacySettings(clerkId: string, settings: PrivacySettings): Promise<PrivacySettings> {
    const userId = await userIdFor(clerkId);
    if (settings.contactSharing === "share_phone") {
        const [user] = await db.select({ verified: users.phoneVerified }).from(users).where(eq(users.id, userId));
        if (!user?.verified) {
            throw new AppError(409, "phone_not_verified", "Add and verify a phone number before sharing it.");
        }
    }
    const before = await findRow(userId);
    const row = await upsert(userId, { contactSharing: settings.contactSharing });
    if ((before?.contactSharing ?? "private") !== row.contactSharing) {
        await db.insert(auditLogs).values({
            actorId: userId,
            action: `settings.contact_sharing.${row.contactSharing}`,
            entityType: "user_settings",
            entityId: userId,
        });
    }
    return { contactSharing: row.contactSharing };
}

/**
 * Settings → Display. Null until the user's choices reach the account, so the web can send
 * the ones already on the device instead of overwriting them with the defaults.
 */
export async function getDisplaySettings(clerkId: string): Promise<DisplaySettings | null> {
    const row = await findRow(await userIdFor(clerkId));
    return row?.display ?? null;
}

export async function saveDisplaySettings(clerkId: string, settings: DisplaySettings): Promise<DisplaySettings> {
    const row = await upsert(await userIdFor(clerkId), { display: settings });
    return row.display ?? settings;
}
