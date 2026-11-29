"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { io, type Socket } from "socket.io-client";
import { useAuth } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { SOCKET_CLIENT_EVENTS, SOCKET_EVENTS } from "@haema/shared";
import { requestKeys } from "@/lib/queries/requests";
import { bankKeys } from "@/lib/queries/blood-banks";
import { appointmentKeys } from "@/lib/queries/appointments";
import { notificationKeys } from "@/lib/queries/notifications";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? "http://localhost:4000";

type SocketContextValue = {
  socket: Socket | null;
  /** Reconnect so the server re-reads the profile and re-joins donor rooms. */
  refreshRooms: () => void;
};

const SocketContext = createContext<SocketContextValue>({ socket: null, refreshRooms: () => undefined });

/** One socket per app (CLAUDE.md §10). Events only invalidate TanStack Query caches. */
export function SocketProvider({ children }: { children: ReactNode }) {
  const { isSignedIn, getToken } = useAuth();
  const queryClient = useQueryClient();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!isSignedIn) return;

    const s = io(SOCKET_URL, {
      // A function, so every (re)connect sends a fresh Clerk token.
      auth: (cb) => {
        void (async () => cb({ token: await getToken() }))();
      },
      transports: ["websocket"],
    });

    const invalidateRequests = () => void queryClient.invalidateQueries({ queryKey: requestKeys.all });
    s.on(SOCKET_EVENTS.REQUEST_NEW, invalidateRequests);
    s.on(SOCKET_EVENTS.REQUEST_UPDATED, invalidateRequests);
    s.on(SOCKET_EVENTS.RESPONSE_NEW, invalidateRequests);
    s.on(SOCKET_EVENTS.NOTIFICATION_NEW, () => void queryClient.invalidateQueries({ queryKey: notificationKeys.all }));
    s.on(SOCKET_EVENTS.APPOINTMENT_UPDATED, () => void queryClient.invalidateQueries({ queryKey: appointmentKeys.all }));
    s.on(SOCKET_EVENTS.INVENTORY_CHANGED, () => void queryClient.invalidateQueries({ queryKey: bankKeys.all }));

    // Expose the socket once it is actually connected (and again after reconnects).
    s.on("connect", () => setSocket(s));
    return () => {
      s.removeAllListeners();
      s.disconnect();
      setSocket(null);
    };
  }, [isSignedIn, getToken, queryClient]);

  const value = useMemo<SocketContextValue>(
    () => ({
      socket,
      refreshRooms: () => {
        if (!socket) return;
        socket.disconnect();
        socket.connect();
      },
    }),
    [socket],
  );

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}

/** Joins a request's room while mounted so its page updates live. */
export function useRequestRoom(requestId: string) {
  const { socket } = useSocket();
  useEffect(() => {
    if (!socket) return;
    const join = () => socket.emit(SOCKET_CLIENT_EVENTS.REQUEST_SUBSCRIBE, requestId);
    join();
    // Rooms are per connection; re-join after reconnects.
    socket.on("connect", join);
    return () => {
      socket.off("connect", join);
      socket.emit(SOCKET_CLIENT_EVENTS.REQUEST_UNSUBSCRIBE, requestId);
    };
  }, [socket, requestId]);
}

/** Follows live stock for the given banks while mounted (signed-in users only). */
export function useBankRooms(bankIds: string[]) {
  const { socket } = useSocket();
  // Stable key so a refetch returning the same banks doesn't resubscribe.
  const key = [...bankIds].sort().join(",");
  useEffect(() => {
    if (!socket || key === "") return;
    const ids = key.split(",");
    const join = () => ids.forEach((id) => socket.emit(SOCKET_CLIENT_EVENTS.BANK_SUBSCRIBE, id));
    join();
    socket.on("connect", join);
    return () => {
      socket.off("connect", join);
      ids.forEach((id) => socket.emit(SOCKET_CLIENT_EVENTS.BANK_UNSUBSCRIBE, id));
    };
  }, [socket, key]);
}
