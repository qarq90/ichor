export const NOTIFICATION_TYPES = [
  "request_new", // a compatible request near a donor
  "response_new", // a donor offered to help with my request
  "request_updated", // my request's status changed (admin actions)
  "appointment_updated", // my appointment was booked / changed
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export const PUSH_PLATFORMS = ["ios", "android"] as const;
export type PushPlatform = (typeof PUSH_PLATFORMS)[number];

/** request:new pushes only for these urgencies (CLAUDE.md §10); every urgency is still saved in-app. */
export const PUSH_REQUEST_URGENCIES = ["urgent", "critical"] as const;
