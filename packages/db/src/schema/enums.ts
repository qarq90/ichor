import { pgEnum } from "drizzle-orm/pg-core";
import { BLOOD_GROUPS, CONTACT_SHARING, CONTACT_TOPICS, GENDERS } from "@haema/shared";

/*
 * Postgres enums (CLAUDE.md §6). Where @haema/shared already lists the values, the enum
 * takes them from there, so the API, the forms and the database can't drift apart.
 */

export const bloodGroup = pgEnum("blood_group", BLOOD_GROUPS);

/** Shelf lives are in CLAUDE.md §8. */
export const component = pgEnum("component", [
    "whole_blood",
    "packed_rbc",
    "platelets",
    "fresh_frozen_plasma",
]);

export const role = pgEnum("role", ["user", "admin"]);

/** A member's role inside one blood bank (Clerk organisation roles org:staff and org:admin). */
export const bankRole = pgEnum("bank_role", ["staff", "admin"]);

export const gender = pgEnum("gender", GENDERS);

/** Whether a donor's group is their own word or confirmed by a bank's test (profile spec D4). */
export const bloodGroupStatus = pgEnum("blood_group_status", [
    "unknown",
    "self_reported",
    "bank_confirmed",
]);

export const contactSharing = pgEnum("contact_sharing", CONTACT_SHARING);

export const urgency = pgEnum("urgency", ["normal", "urgent", "critical"]);

export const requestStatus = pgEnum("request_status", [
    "pending",
    "approved",
    "fulfilled",
    "rejected",
    "cancelled",
]);

/** A donor's "I can donate" on a request, from offer to donation. */
export const responseStatus = pgEnum("response_status", [
    "offered",
    "confirmed",
    "declined",
    "withdrawn",
    "donated",
]);

export const unitStatus = pgEnum("unit_status", [
    "available",
    "reserved",
    "issued",
    "expired",
    "discarded",
]);

/** Each step of a unit's life, which Drop Trace shows to the donor. */
export const unitEventType = pgEnum("unit_event_type", [
    "collected",
    "tested",
    "stored",
    "reserved",
    "released",
    "issued",
    "transferred",
    "expired",
    "discarded",
]);

export const appointmentStatus = pgEnum("appointment_status", [
    "pending",
    "confirmed",
    "cancelled",
    "completed",
    "no_show",
]);

export const campStatus = pgEnum("camp_status", ["draft", "published", "cancelled", "completed"]);

export const consultationMode = pgEnum("consultation_mode", ["in_person", "video"]);

export const weekday = pgEnum("weekday", ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);

export const notificationKind = pgEnum("notification_kind", [
    "request_nearby",
    "my_request_update",
    "appointment",
    "doctor_appointment",
    "donation_recorded",
    "can_donate_again",
    "unit_used",
    "badge_earned",
    "haema",
]);

export const pushPlatform = pgEnum("push_platform", ["ios", "android", "web"]);

/** What an uploaded, encrypted file is (CLAUDE.md §11). */
export const documentKind = pgEnum("document_kind", [
    "requisition",
    "prescription",
    "medical_report",
    "data_export",
]);

export const exportStatus = pgEnum("export_status", ["pending", "ready", "expired", "failed"]);

export const postStatus = pgEnum("post_status", ["draft", "published", "archived"]);

export const squadRole = pgEnum("squad_role", ["owner", "member"]);

export const contactKind = pgEnum("contact_kind", ["email", "phone"]);

export const contactChangeStatus = pgEnum("contact_change_status", [
    "pending_verification",
    "verified",
    "expired",
    "cancelled",
]);

/** What a Contact message is about (shared CONTACT_TOPICS). */
export const contactTopic = pgEnum("contact_topic", CONTACT_TOPICS);

export const contactMessageStatus = pgEnum("contact_message_status", ["new", "in_progress", "closed"]);
