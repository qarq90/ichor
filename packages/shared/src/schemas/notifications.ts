import { z } from "zod";
import { NOTIFICATION_TYPES, PUSH_PLATFORMS } from "../constants/notifications";

export const notificationSchema = z.object({
  id: z.uuid(),
  type: z.enum(NOTIFICATION_TYPES),
  title: z.string(),
  body: z.string(),
  /** In-app path to open, e.g. /requests/<id>. */
  link: z.string().nullable(),
  read: z.boolean(),
  createdAt: z.string(),
});
export type NotificationDTO = z.infer<typeof notificationSchema>;

export type UnreadCountDTO = { unread: number };

/** Body of POST /api/v1/me/push-tokens (mobile app). */
export const pushTokenInputSchema = z.object({
  token: z.string().regex(/^Expo(nent)?PushToken\[[^\]]+\]$/, "Not an Expo push token"),
  platform: z.enum(PUSH_PLATFORMS),
});
export type PushTokenInput = z.infer<typeof pushTokenInputSchema>;

export type DonationDTO = {
  id: string;
  bankId: string;
  bankName: string;
  donatedAt: string;
  volumeMl: number;
  unitsCreated: number;
};

export type DonationHistoryDTO = {
  donations: DonationDTO[];
  totalDonations: number;
  /** From the donor profile (may include donations made outside Haema). */
  lastDonationDate: string | null;
};
