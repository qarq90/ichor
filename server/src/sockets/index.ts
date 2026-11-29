import type { Server as HttpServer } from "node:http";
import { Server, type DefaultEventsMap } from "socket.io";
import { verifyToken } from "@clerk/express";
import { eq } from "drizzle-orm";
import { schema } from "@haema/db";
import { SOCKET_CLIENT_EVENTS, socketRooms } from "@haema/shared";
import { z } from "zod";
import { env } from "../env";
import { db } from "../lib/db";
import { getOrCreateUser, refreshRole, type CurrentUser } from "../services/users";
import { getRequestDetail } from "../services/requests";
import { bankExists } from "../services/blood-banks";
import { setSocketServer } from "./emit";

type SocketData = { user: CurrentUser };
type Events = DefaultEventsMap;

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server<Events, Events, Events, SocketData>(httpServer, {
    cors: { origin: env.CORS_ORIGINS, credentials: true },
  });

  // Verify the Clerk session token before the socket can join any room (CLAUDE.md §7).
  io.use(async (socket, next) => {
    const token: unknown = socket.handshake.auth.token;
    if (typeof token !== "string" || token.length === 0) return next(new Error("UNAUTHENTICATED"));
    try {
      const claims = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
      // Fresh role: only current admins may join the admin room.
      socket.data.user = await refreshRole(await getOrCreateUser(claims.sub));
      next();
    } catch {
      next(new Error("UNAUTHENTICATED"));
    }
  });

  io.on("connection", async (socket) => {
    const { user } = socket.data;

    // Register handlers before any await so an early subscribe from the client isn't dropped.
    // Joining one request's room requires the same access as reading it over REST.
    socket.on(SOCKET_CLIENT_EVENTS.REQUEST_SUBSCRIBE, async (rawId: unknown) => {
      const id = z.uuid().safeParse(rawId);
      if (!id.success) return;
      try {
        await getRequestDetail(user, id.data);
        await socket.join(socketRooms.request(id.data));
      } catch {
        // No access: silently ignore, as REST would answer 404.
      }
    });
    socket.on(SOCKET_CLIENT_EVENTS.REQUEST_UNSUBSCRIBE, async (rawId: unknown) => {
      if (typeof rawId === "string") await socket.leave(socketRooms.request(rawId));
    });

    // Bank stock is public, so any signed-in user may follow a bank that exists.
    socket.on(SOCKET_CLIENT_EVENTS.BANK_SUBSCRIBE, async (rawId: unknown) => {
      const id = z.uuid().safeParse(rawId);
      if (id.success && (await bankExists(id.data))) await socket.join(socketRooms.bank(id.data));
    });
    socket.on(SOCKET_CLIENT_EVENTS.BANK_UNSUBSCRIBE, async (rawId: unknown) => {
      if (typeof rawId === "string") await socket.leave(socketRooms.bank(rawId));
    });

    await socket.join(socketRooms.user(user.id));
    if (user.role === "admin") await socket.join(socketRooms.admin());

    // Donor rooms follow the profile at connect time; clients reconnect after editing it.
    const [profile] = await db
      .select({
        bloodGroup: schema.donorProfiles.bloodGroup,
        city: schema.donorProfiles.city,
        isAvailable: schema.donorProfiles.isAvailable,
      })
      .from(schema.donorProfiles)
      .where(eq(schema.donorProfiles.userId, user.id))
      .limit(1);
    if (profile?.isAvailable) await socket.join(socketRooms.donors(profile.bloodGroup, profile.city));
  });

  setSocketServer(io);
  return io;
}
