import { clerkClient } from "@clerk/express";
import {
    DEFAULT_NOTIFICATION_SETTINGS,
    DEFAULT_STAFF_NOTIFICATION_SETTINGS,
    STAFF_ALERT_CLASSES,
    type StaffNotificationSettings,
} from "@haema/shared";
import { desc, eq, schema, sql } from "@haema/db";
import { db } from "../lib/db";
import { userIdFor } from "./users";

const { auditLogs, userSettings } = schema;

/** What Settings → Profile shows. Permissions come from here, never worked out in the app. */
export type StaffMe = {
    name: string;
    email: string | null;
    role: { label: string; description: string };
    permissions: string[];
};

/** Admins can do everything the admin app offers today (CLAUDE.md §9, admin MVP). */
const ADMIN_PERMISSIONS = [
    "View and reply to contact messages",
    "Look up donors and their eligibility",
    "View inventory",
    "Add, issue and discard units",
    "Approve, reject and fulfil blood requests",
    "Record donations",
    "Manage appointments",
];

export async function getStaffMe(clerkId: string): Promise<StaffMe> {
    const account = await clerkClient.users.getUser(clerkId);
    const email = account.primaryEmailAddress?.emailAddress ?? account.emailAddresses[0]?.emailAddress ?? null;
    return {
        name: [account.firstName, account.lastName].filter(Boolean).join(" ") || email?.split("@")[0] || "",
        email,
        role: {
            label: "Blood bank administrator",
            description: "Runs a blood bank's stock, requests, donations and appointments in Haema.",
        },
        permissions: ADMIN_PERMISSIONS,
    };
}

type StaffBlob = { notifications?: StaffNotificationSettings };

async function staffBlob(userId: string): Promise<StaffBlob> {
    const [row] = await db.select({ staff: userSettings.staff }).from(userSettings).where(eq(userSettings.userId, userId));
    return (row?.staff as StaffBlob | null) ?? {};
}

/** Staff settings → Notifications; the defaults until saved. */
export async function getStaffNotifications(clerkId: string): Promise<StaffNotificationSettings> {
    const blob = await staffBlob(await userIdFor(clerkId));
    return blob.notifications ?? DEFAULT_STAFF_NOTIFICATION_SETTINGS;
}

/**
 * Saves the staff alert settings (already validated, so safety-critical alerts stay on) and
 * audits which alert classes were turned on or off.
 */
export async function saveStaffNotifications(
    clerkId: string,
    settings: StaffNotificationSettings,
): Promise<StaffNotificationSettings> {
    const userId = await userIdFor(clerkId);
    const blob = await staffBlob(userId);
    const before = blob.notifications ?? DEFAULT_STAFF_NOTIFICATION_SETTINGS;
    const staff = { ...blob, notifications: settings };

    const changed = STAFF_ALERT_CLASSES.filter((c) => before.inApp[c] !== settings.inApp[c]);
    await db.batch([
        db
            .insert(userSettings)
            .values({ userId, notifications: DEFAULT_NOTIFICATION_SETTINGS, staff })
            .onConflictDoUpdate({
                target: userSettings.userId,
                set: { staff, version: sql`${userSettings.version} + 1`, updatedAt: new Date() },
            }),
        db.insert(auditLogs).values({
            actorId: userId,
            action: "settings.staff_notifications",
            entityType: "user_settings",
            entityId: userId,
            before: { inApp: Object.fromEntries(changed.map((c) => [c, before.inApp[c]])), quietHours: before.quietHours.enabled, digest: before.digest.mode },
            after: { inApp: Object.fromEntries(changed.map((c) => [c, settings.inApp[c]])), quietHours: settings.quietHours.enabled, digest: settings.digest.mode },
            confirmed: true,
        }),
    ]);
    return settings;
}

export const AUDIT_PAGE_SIZE = 50;

export type AuditEntry = { id: string; action: string; entityType: string; entityId: string | null; at: string };

/** Staff settings → Security: what this person did, newest first. Read-only; no names or values. */
export async function myAuditLog(
    clerkId: string,
    page: number,
): Promise<{ items: AuditEntry[]; page: number; totalPages: number }> {
    const userId = await userIdFor(clerkId);
    const [count] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(auditLogs)
        .where(eq(auditLogs.actorId, userId));
    const totalPages = Math.max(1, Math.ceil((count?.n ?? 0) / AUDIT_PAGE_SIZE));
    const current = Math.min(Math.max(1, page), totalPages);
    const rows = await db
        .select({
            id: auditLogs.id,
            action: auditLogs.action,
            entityType: auditLogs.entityType,
            entityId: auditLogs.entityId,
            at: auditLogs.at,
        })
        .from(auditLogs)
        .where(eq(auditLogs.actorId, userId))
        .orderBy(desc(auditLogs.at))
        .limit(AUDIT_PAGE_SIZE)
        .offset((current - 1) * AUDIT_PAGE_SIZE);
    return { items: rows.map((r) => ({ ...r, at: r.at.toISOString() })), page: current, totalPages };
}
