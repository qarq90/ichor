import type { Server } from "socket.io";
import {
  type AppointmentDTO,
  compatibleDonorsForComponent,
  SOCKET_EVENTS,
  socketRooms,
  type BloodGroup,
  type Component,
  type InventoryChangedDTO,
  type NotificationDTO,
  type RequestEventDTO,
  type RequestResponseDTO,
} from "@haema/shared";

// Set once at startup; services emit through these helpers so room logic lives in one place.
let io: Server | null = null;

export function setSocketServer(server: Server) {
  io = server;
}

// Call these only after the DB write has committed (CLAUDE.md §10).

export function emitRequestNew(
  request: { id: string; requesterId: string; bloodGroup: BloodGroup; component: Component; city: string },
  payload: RequestEventDTO,
) {
  if (!io) return;
  const donorRooms = compatibleDonorsForComponent(request.bloodGroup, request.component).map((g) =>
    socketRooms.donors(g, request.city),
  );
  io.to([...donorRooms, socketRooms.admin()]).except(socketRooms.user(request.requesterId)).emit(
    SOCKET_EVENTS.REQUEST_NEW,
    payload,
  );
}

export function emitRequestUpdated(request: { id: string; requesterId: string }, payload: RequestEventDTO) {
  io?.to([socketRooms.request(request.id), socketRooms.user(request.requesterId), socketRooms.admin()]).emit(
    SOCKET_EVENTS.REQUEST_UPDATED,
    payload,
  );
}

export function emitResponseNew(requesterId: string, payload: RequestResponseDTO) {
  io?.to([socketRooms.user(requesterId), socketRooms.admin()]).emit(SOCKET_EVENTS.RESPONSE_NEW, payload);
}

export function emitInventoryChanged(payload: InventoryChangedDTO) {
  io?.to([socketRooms.bank(payload.bankId), socketRooms.admin()]).emit(SOCKET_EVENTS.INVENTORY_CHANGED, payload);
}

export function emitAppointmentUpdated(donorId: string, payload: AppointmentDTO) {
  io?.to([socketRooms.user(donorId), socketRooms.admin()]).emit(SOCKET_EVENTS.APPOINTMENT_UPDATED, payload);
}

export function emitNotificationNew(userId: string, payload: NotificationDTO) {
  io?.to(socketRooms.user(userId)).emit(SOCKET_EVENTS.NOTIFICATION_NEW, payload);
}
