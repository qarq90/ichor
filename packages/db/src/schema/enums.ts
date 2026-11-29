import { pgEnum } from "drizzle-orm/pg-core";
import {
  APPOINTMENT_STATUSES,
  BLOOD_GROUPS,
  COMPONENTS,
  DOCUMENT_MIME_ENUM_VALUES,
  GENDERS,
  NOTIFICATION_TYPES,
  PUSH_PLATFORMS,
  REQUEST_STATUSES,
  RESPONSE_STATUSES,
  ROLES,
  UNIT_STATUSES,
  URGENCIES,
} from "@haema/shared";

export const bloodGroupEnum = pgEnum("blood_group", BLOOD_GROUPS);
export const genderEnum = pgEnum("gender", GENDERS);
export const roleEnum = pgEnum("role", ROLES);
export const componentEnum = pgEnum("component", COMPONENTS);
export const urgencyEnum = pgEnum("urgency", URGENCIES);
export const requestStatusEnum = pgEnum("request_status", REQUEST_STATUSES);
export const responseStatusEnum = pgEnum("response_status", RESPONSE_STATUSES);
export const unitStatusEnum = pgEnum("unit_status", UNIT_STATUSES);
export const appointmentStatusEnum = pgEnum("appointment_status", APPOINTMENT_STATUSES);
export const notificationTypeEnum = pgEnum("notification_type", NOTIFICATION_TYPES);
export const pushPlatformEnum = pgEnum("push_platform", PUSH_PLATFORMS);
export const documentMimeEnum = pgEnum("document_mime", DOCUMENT_MIME_ENUM_VALUES);
