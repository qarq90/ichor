"use client";

import { useEffect, type ReactNode } from "react";
import { io } from "socket.io-client";
import { useAuth } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { SOCKET_EVENTS } from "@haema/shared";
import { adminKeys } from "@/lib/queries/admin";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

/**
 * Admins join the server's `admin` room, which receives every request, response,
 * inventory and appointment event (CLAUDE.md §10). Events only invalidate queries.
 */
export function SocketProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isSignedIn) return;
    const s = io(SOCKET_URL, {
      auth: (cb) => {
        void (async () => cb({ token: await getToken() }))();
      },
      transports: ["websocket"],
    });
    const invalidate = (key: readonly string[]) => () => void queryClient.invalidateQueries({ queryKey: key });
    s.on(SOCKET_EVENTS.REQUEST_NEW, invalidate(adminKeys.requests));
    s.on(SOCKET_EVENTS.REQUEST_UPDATED, invalidate(adminKeys.requests));
    s.on(SOCKET_EVENTS.RESPONSE_NEW, invalidate(adminKeys.requests));
    s.on(SOCKET_EVENTS.INVENTORY_CHANGED, invalidate(adminKeys.inventory));
    s.on(SOCKET_EVENTS.APPOINTMENT_UPDATED, invalidate(adminKeys.appointments));
    // The dashboard summarises all of the above.
    for (const ev of Object.values(SOCKET_EVENTS)) s.on(ev, invalidate(adminKeys.dashboard));
    return () => {
      s.removeAllListeners();
      s.disconnect();
    };
  }, [isSignedIn, getToken, queryClient]);

  return <>{children}</>;
}
