// Single source for socket event names; never hard-code these strings elsewhere.
export const SOCKET_EVENTS = {
  REQUEST_NEW: "request:new",
  REQUEST_UPDATED: "request:updated",
  RESPONSE_NEW: "response:new",
  INVENTORY_CHANGED: "inventory:changed",
  APPOINTMENT_UPDATED: "appointment:updated",
  NOTIFICATION_NEW: "notification:new",
} as const;
export type SocketEvent = (typeof SOCKET_EVENTS)[keyof typeof SOCKET_EVENTS];

// Client → server: ask to join/leave a single request's room (server checks access).
export const SOCKET_CLIENT_EVENTS = {
  REQUEST_SUBSCRIBE: "request:subscribe",
  REQUEST_UNSUBSCRIBE: "request:unsubscribe",
  BANK_SUBSCRIBE: "bank:subscribe",
  BANK_UNSUBSCRIBE: "bank:unsubscribe",
} as const;

/** Room names, built in one place so server joins and emits always agree. */
export const socketRooms = {
  user: (userId: string) => `user:${userId}`,
  admin: () => "admin",
  request: (requestId: string) => `request:${requestId}`,
  bank: (bankId: string) => `bank:${bankId}`,
  // Socket.io room targeting is a union, so group ∩ city is its own room.
  donors: (bloodGroup: string, city: string) => `donors:${bloodGroup}:${city.trim().toLowerCase()}`,
};
