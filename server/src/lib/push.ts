import { inArray } from "drizzle-orm";
import { schema } from "@haema/db";
import { db } from "./db";

// Expo's push service fans out to APNs / FCM. No access token is needed unless
// "enhanced push security" is turned on for the Expo project.
const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const BATCH_SIZE = 100; // Expo's per-request limit

export type PushMessage = {
  to: string;
  title: string;
  body: string;
  /** Opened by the app on tap; keep it to ids and paths. */
  data?: Record<string, string>;
};

type Ticket = { status: "ok" | "error"; details?: { error?: string } };

/**
 * Sends pushes and forgets: failures are logged, never thrown, so a push outage
 * can't fail the request that triggered it. Payloads leave our servers (Expo, Apple,
 * Google), so callers must keep them free of medical or personal details.
 */
export async function sendPushes(messages: PushMessage[]): Promise<void> {
  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const batch = messages.slice(i, i + BATCH_SIZE);
    try {
      const res = await fetch(EXPO_PUSH_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(batch.map((m) => ({ ...m, sound: "default" }))),
      });
      if (!res.ok) {
        console.error(`push: Expo responded ${res.status}`);
        continue;
      }
      const { data } = (await res.json()) as { data?: Ticket[] };
      // Tokens of uninstalled apps: drop them so we stop sending.
      const dead = (data ?? [])
        .map((t, idx) => (t.status === "error" && t.details?.error === "DeviceNotRegistered" ? batch[idx]?.to : null))
        .filter((t): t is string => !!t);
      if (dead.length > 0) await db.delete(schema.pushTokens).where(inArray(schema.pushTokens.token, dead));
    } catch (err) {
      console.error("push: send failed:", err instanceof Error ? err.message : "unknown");
    }
  }
}

export async function tokensFor(userIds: string[]): Promise<string[]> {
  if (userIds.length === 0) return [];
  const rows = await db
    .select({ token: schema.pushTokens.token })
    .from(schema.pushTokens)
    .where(inArray(schema.pushTokens.userId, userIds));
  return rows.map((r) => r.token);
}
