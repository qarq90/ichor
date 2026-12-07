CREATE TYPE "public"."appointment_status" AS ENUM('pending', 'confirmed', 'cancelled', 'completed', 'no_show');--> statement-breakpoint
CREATE TYPE "public"."bank_role" AS ENUM('staff', 'admin');--> statement-breakpoint
CREATE TYPE "public"."blood_group" AS ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-');--> statement-breakpoint
CREATE TYPE "public"."blood_group_status" AS ENUM('unknown', 'self_reported', 'bank_confirmed');--> statement-breakpoint
CREATE TYPE "public"."camp_status" AS ENUM('draft', 'published', 'cancelled', 'completed');--> statement-breakpoint
CREATE TYPE "public"."component" AS ENUM('whole_blood', 'packed_rbc', 'platelets', 'fresh_frozen_plasma');--> statement-breakpoint
CREATE TYPE "public"."consultation_mode" AS ENUM('in_person', 'video');--> statement-breakpoint
CREATE TYPE "public"."contact_change_status" AS ENUM('pending_verification', 'verified', 'expired', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."contact_kind" AS ENUM('email', 'phone');--> statement-breakpoint
CREATE TYPE "public"."contact_sharing" AS ENUM('private', 'share_phone');--> statement-breakpoint
CREATE TYPE "public"."document_kind" AS ENUM('requisition', 'prescription', 'medical_report', 'data_export');--> statement-breakpoint
CREATE TYPE "public"."export_status" AS ENUM('pending', 'ready', 'expired', 'failed');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('male', 'female', 'other', 'prefer_not_to_say');--> statement-breakpoint
CREATE TYPE "public"."notification_kind" AS ENUM('request_nearby', 'my_request_update', 'appointment', 'doctor_appointment', 'donation_recorded', 'can_donate_again', 'unit_used', 'badge_earned', 'haema');--> statement-breakpoint
CREATE TYPE "public"."post_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."push_platform" AS ENUM('ios', 'android', 'web');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('pending', 'approved', 'fulfilled', 'rejected', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."response_status" AS ENUM('offered', 'confirmed', 'declined', 'withdrawn', 'donated');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TYPE "public"."squad_role" AS ENUM('owner', 'member');--> statement-breakpoint
CREATE TYPE "public"."unit_event_type" AS ENUM('collected', 'tested', 'stored', 'reserved', 'released', 'issued', 'transferred', 'expired', 'discarded');--> statement-breakpoint
CREATE TYPE "public"."unit_status" AS ENUM('available', 'reserved', 'issued', 'expired', 'discarded');--> statement-breakpoint
CREATE TYPE "public"."urgency" AS ENUM('normal', 'urgent', 'critical');--> statement-breakpoint
CREATE TYPE "public"."weekday" AS ENUM('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');--> statement-breakpoint
CREATE TABLE "data_exports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "export_status" DEFAULT 'pending' NOT NULL,
	"object_key" text,
	"expires_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "donor_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"blood_group" "blood_group",
	"blood_group_status" "blood_group_status" DEFAULT 'unknown' NOT NULL,
	"blood_group_confirmed_by_bank_id" uuid,
	"blood_group_confirmed_at" timestamp with time zone,
	"date_of_birth" date NOT NULL,
	"gender" "gender" NOT NULL,
	"weight_kg" smallint NOT NULL,
	"city" text NOT NULL,
	"lat_rounded" numeric(5, 2),
	"lng_rounded" numeric(5, 2),
	"last_donation_date" date,
	"last_donation_set_by_bank_id" uuid,
	"is_available" boolean DEFAULT true NOT NULL,
	"paused_until" date
);
--> statement-breakpoint
CREATE TABLE "push_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"platform" "push_platform" NOT NULL,
	"last_used_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "user_settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"notifications" jsonb NOT NULL,
	"display" jsonb NOT NULL,
	"contact_sharing" "contact_sharing" DEFAULT 'private' NOT NULL,
	"staff" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"clerk_id" text NOT NULL,
	"role" "role" DEFAULT 'user' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text,
	"email" text,
	"phone_encrypted" text,
	"phone_masked" text,
	"phone_verified" boolean DEFAULT false NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "bank_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"bank_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "bank_role" DEFAULT 'staff' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blood_banks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"clerk_org_id" text NOT NULL,
	"name" text NOT NULL,
	"license_number" text NOT NULL,
	"phone" text,
	"email" text,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"lat" numeric(9, 6) NOT NULL,
	"lng" numeric(9, 6) NOT NULL,
	"opening_hours" jsonb,
	"low_stock_threshold" smallint DEFAULT 5 NOT NULL,
	"verified_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "donations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"donor_id" uuid,
	"bank_id" uuid NOT NULL,
	"camp_id" uuid,
	"appointment_id" uuid,
	"donated_at" timestamp with time zone NOT NULL,
	"blood_group" "blood_group" NOT NULL,
	"volume_ml" smallint NOT NULL,
	"screening_passed" boolean NOT NULL,
	"notes" text,
	"recorded_by_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_units" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"bank_id" uuid NOT NULL,
	"donation_id" uuid,
	"unit_code" text NOT NULL,
	"blood_group" "blood_group" NOT NULL,
	"component" "component" NOT NULL,
	"volume_ml" smallint NOT NULL,
	"collected_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"status" "unit_status" DEFAULT 'available' NOT NULL,
	"request_id" uuid,
	"issued_at" timestamp with time zone,
	"discard_reason" text
);
--> statement-breakpoint
CREATE TABLE "unit_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"unit_id" uuid NOT NULL,
	"type" "unit_event_type" NOT NULL,
	"bank_id" uuid,
	"facility_name" text,
	"actor_id" uuid,
	"note" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blood_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reference" text NOT NULL,
	"requester_id" uuid,
	"bank_id" uuid,
	"patient_name" text NOT NULL,
	"patient_age" smallint,
	"patient_gender" "gender",
	"blood_group" "blood_group" NOT NULL,
	"component" "component" DEFAULT 'whole_blood' NOT NULL,
	"units_needed" smallint NOT NULL,
	"urgency" "urgency" DEFAULT 'normal' NOT NULL,
	"status" "request_status" DEFAULT 'pending' NOT NULL,
	"hospital_name" text NOT NULL,
	"area" text NOT NULL,
	"city" text NOT NULL,
	"lat" numeric(9, 6) NOT NULL,
	"lng" numeric(9, 6) NOT NULL,
	"needed_by" timestamp with time zone,
	"notes" text,
	"reviewed_by_id" uuid,
	"approved_at" timestamp with time zone,
	"rejected_at" timestamp with time zone,
	"rejection_reason" text,
	"fulfilled_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"owner_id" uuid,
	"kind" "document_kind" NOT NULL,
	"request_id" uuid,
	"object_key" text NOT NULL,
	"cid" text NOT NULL,
	"mime_type" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"verified_by_id" uuid,
	"verified_at" timestamp with time zone,
	"delete_after" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "request_mutes" (
	"user_id" uuid NOT NULL,
	"request_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "request_responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"request_id" uuid NOT NULL,
	"donor_id" uuid NOT NULL,
	"status" "response_status" DEFAULT 'offered' NOT NULL,
	"distance_km" smallint,
	"phone_shared" boolean DEFAULT false NOT NULL,
	"confirmed_at" timestamp with time zone,
	"withdrawn_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "camp_slots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"camp_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"capacity" smallint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "camps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"bank_id" uuid NOT NULL,
	"organizer_name" text,
	"title" text NOT NULL,
	"description" text,
	"venue" text NOT NULL,
	"address" text NOT NULL,
	"city" text NOT NULL,
	"lat" numeric(9, 6) NOT NULL,
	"lng" numeric(9, 6) NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"banner_key" text,
	"status" "camp_status" DEFAULT 'draft' NOT NULL,
	"created_by_id" uuid
);
--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"donor_id" uuid NOT NULL,
	"bank_id" uuid NOT NULL,
	"camp_id" uuid,
	"camp_slot_id" uuid,
	"starts_at" timestamp with time zone NOT NULL,
	"status" "appointment_status" DEFAULT 'pending' NOT NULL,
	"checked_in_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancel_reason" text
);
--> statement-breakpoint
CREATE TABLE "doctor_appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"patient_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"mode" "consultation_mode" NOT NULL,
	"status" "appointment_status" DEFAULT 'pending' NOT NULL,
	"reason" text,
	"video_room_id" text,
	"cancelled_at" timestamp with time zone,
	"cancel_reason" text
);
--> statement-breakpoint
CREATE TABLE "doctor_availability" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"doctor_id" uuid NOT NULL,
	"weekday" "weekday" NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"slot_minutes" smallint DEFAULT 20 NOT NULL,
	"mode" "consultation_mode" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid,
	"name" text NOT NULL,
	"specialty" text NOT NULL,
	"qualifications" text,
	"registration_number" text NOT NULL,
	"bank_id" uuid,
	"clinic_name" text,
	"city" text NOT NULL,
	"bio" text,
	"modes" "consultation_mode"[] NOT NULL,
	"fee_inr" integer,
	"verified_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prescriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"doctor_appointment_id" uuid NOT NULL,
	"document_id" uuid,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "notification_kind" NOT NULL,
	"data" jsonb NOT NULL,
	"read_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "blog_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"body" text NOT NULL,
	"cover_image_key" text,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"author_id" uuid,
	"status" "post_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "badges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"icon" text NOT NULL,
	"criteria" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quest_points" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"points" integer NOT NULL,
	"reason" text NOT NULL,
	"donation_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "squad_members" (
	"squad_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" "squad_role" DEFAULT 'member' NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "squad_members_squad_id_user_id_pk" PRIMARY KEY("squad_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "squads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"city" text,
	"invite_code" text NOT NULL,
	"created_by_id" uuid
);
--> statement-breakpoint
CREATE TABLE "user_badges" (
	"user_id" uuid NOT NULL,
	"badge_id" uuid NOT NULL,
	"awarded_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_badges_user_id_badge_id_pk" PRIMARY KEY("user_id","badge_id")
);
--> statement-breakpoint
CREATE TABLE "rare_blood_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"frequency" text
);
--> statement-breakpoint
CREATE TABLE "rare_donors" (
	"user_id" uuid NOT NULL,
	"rare_type_id" uuid NOT NULL,
	"status" "blood_group_status" DEFAULT 'self_reported' NOT NULL,
	"confirmed_by_bank_id" uuid,
	"confirmed_at" timestamp with time zone,
	"paused_until" date,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rare_donors_user_id_rare_type_id_pk" PRIMARY KEY("user_id","rare_type_id")
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" uuid,
	"field" text,
	"before" jsonb,
	"after" jsonb,
	"confirmed" boolean DEFAULT false NOT NULL,
	"session_id" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"type" text NOT NULL,
	"clerk_session_id" text,
	"ip" text,
	"user_agent" text,
	"city" text,
	"country" text,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_change_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"kind" "contact_kind" NOT NULL,
	"value_encrypted" text NOT NULL,
	"value_masked" text NOT NULL,
	"status" "contact_change_status" DEFAULT 'pending_verification' NOT NULL,
	"attempts" smallint DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "data_exports" ADD CONSTRAINT "data_exports_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donor_profiles" ADD CONSTRAINT "donor_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donor_profiles" ADD CONSTRAINT "donor_profiles_blood_group_confirmed_by_bank_id_blood_banks_id_fk" FOREIGN KEY ("blood_group_confirmed_by_bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donor_profiles" ADD CONSTRAINT "donor_profiles_last_donation_set_by_bank_id_blood_banks_id_fk" FOREIGN KEY ("last_donation_set_by_bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "push_tokens" ADD CONSTRAINT "push_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_members" ADD CONSTRAINT "bank_members_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_members" ADD CONSTRAINT "bank_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_donor_id_users_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_camp_id_camps_id_fk" FOREIGN KEY ("camp_id") REFERENCES "public"."camps"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "donations" ADD CONSTRAINT "donations_recorded_by_id_users_id_fk" FOREIGN KEY ("recorded_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_units" ADD CONSTRAINT "inventory_units_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_units" ADD CONSTRAINT "inventory_units_donation_id_donations_id_fk" FOREIGN KEY ("donation_id") REFERENCES "public"."donations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_units" ADD CONSTRAINT "inventory_units_request_id_blood_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."blood_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_events" ADD CONSTRAINT "unit_events_unit_id_inventory_units_id_fk" FOREIGN KEY ("unit_id") REFERENCES "public"."inventory_units"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_events" ADD CONSTRAINT "unit_events_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "unit_events" ADD CONSTRAINT "unit_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blood_requests" ADD CONSTRAINT "blood_requests_requester_id_users_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blood_requests" ADD CONSTRAINT "blood_requests_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blood_requests" ADD CONSTRAINT "blood_requests_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_request_id_blood_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."blood_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_verified_by_id_users_id_fk" FOREIGN KEY ("verified_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_mutes" ADD CONSTRAINT "request_mutes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_mutes" ADD CONSTRAINT "request_mutes_request_id_blood_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."blood_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_responses" ADD CONSTRAINT "request_responses_request_id_blood_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."blood_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_responses" ADD CONSTRAINT "request_responses_donor_id_users_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "camp_slots" ADD CONSTRAINT "camp_slots_camp_id_camps_id_fk" FOREIGN KEY ("camp_id") REFERENCES "public"."camps"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "camps" ADD CONSTRAINT "camps_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "camps" ADD CONSTRAINT "camps_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_donor_id_users_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_camp_id_camps_id_fk" FOREIGN KEY ("camp_id") REFERENCES "public"."camps"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_camp_slot_id_camp_slots_id_fk" FOREIGN KEY ("camp_slot_id") REFERENCES "public"."camp_slots"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_appointments" ADD CONSTRAINT "doctor_appointments_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_appointments" ADD CONSTRAINT "doctor_appointments_patient_id_users_id_fk" FOREIGN KEY ("patient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctor_availability" ADD CONSTRAINT "doctor_availability_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "doctors" ADD CONSTRAINT "doctors_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_doctor_appointment_id_doctor_appointments_id_fk" FOREIGN KEY ("doctor_appointment_id") REFERENCES "public"."doctor_appointments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prescriptions" ADD CONSTRAINT "prescriptions_document_id_documents_id_fk" FOREIGN KEY ("document_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quest_points" ADD CONSTRAINT "quest_points_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quest_points" ADD CONSTRAINT "quest_points_donation_id_donations_id_fk" FOREIGN KEY ("donation_id") REFERENCES "public"."donations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "squad_members" ADD CONSTRAINT "squad_members_squad_id_squads_id_fk" FOREIGN KEY ("squad_id") REFERENCES "public"."squads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "squad_members" ADD CONSTRAINT "squad_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "squads" ADD CONSTRAINT "squads_created_by_id_users_id_fk" FOREIGN KEY ("created_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_badges" ADD CONSTRAINT "user_badges_badge_id_badges_id_fk" FOREIGN KEY ("badge_id") REFERENCES "public"."badges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rare_donors" ADD CONSTRAINT "rare_donors_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rare_donors" ADD CONSTRAINT "rare_donors_rare_type_id_rare_blood_types_id_fk" FOREIGN KEY ("rare_type_id") REFERENCES "public"."rare_blood_types"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rare_donors" ADD CONSTRAINT "rare_donors_confirmed_by_bank_id_blood_banks_id_fk" FOREIGN KEY ("confirmed_by_bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth_events" ADD CONSTRAINT "auth_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_change_requests" ADD CONSTRAINT "contact_change_requests_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "data_exports_user_id_index" ON "data_exports" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "donor_profiles_user_id_index" ON "donor_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "donor_profiles_blood_group_city_is_available_index" ON "donor_profiles" USING btree ("blood_group","city","is_available");--> statement-breakpoint
CREATE UNIQUE INDEX "push_tokens_token_index" ON "push_tokens" USING btree ("token");--> statement-breakpoint
CREATE INDEX "push_tokens_user_id_index" ON "push_tokens" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_clerk_id_index" ON "users" USING btree ("clerk_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bank_members_bank_id_user_id_index" ON "bank_members" USING btree ("bank_id","user_id");--> statement-breakpoint
CREATE INDEX "bank_members_user_id_index" ON "bank_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "blood_banks_clerk_org_id_index" ON "blood_banks" USING btree ("clerk_org_id");--> statement-breakpoint
CREATE UNIQUE INDEX "blood_banks_license_number_index" ON "blood_banks" USING btree ("license_number");--> statement-breakpoint
CREATE INDEX "blood_banks_city_index" ON "blood_banks" USING btree ("city");--> statement-breakpoint
CREATE INDEX "donations_donor_id_donated_at_index" ON "donations" USING btree ("donor_id","donated_at");--> statement-breakpoint
CREATE INDEX "donations_bank_id_donated_at_index" ON "donations" USING btree ("bank_id","donated_at");--> statement-breakpoint
CREATE UNIQUE INDEX "inventory_units_bank_id_unit_code_index" ON "inventory_units" USING btree ("bank_id","unit_code");--> statement-breakpoint
CREATE INDEX "inventory_units_bank_id_blood_group_status_expires_at_index" ON "inventory_units" USING btree ("bank_id","blood_group","status","expires_at");--> statement-breakpoint
CREATE INDEX "inventory_units_donation_id_index" ON "inventory_units" USING btree ("donation_id");--> statement-breakpoint
CREATE INDEX "inventory_units_request_id_index" ON "inventory_units" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "unit_events_unit_id_at_index" ON "unit_events" USING btree ("unit_id","at");--> statement-breakpoint
CREATE UNIQUE INDEX "blood_requests_reference_index" ON "blood_requests" USING btree ("reference");--> statement-breakpoint
CREATE INDEX "blood_requests_status_blood_group_city_index" ON "blood_requests" USING btree ("status","blood_group","city");--> statement-breakpoint
CREATE INDEX "blood_requests_requester_id_index" ON "blood_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "blood_requests_bank_id_status_index" ON "blood_requests" USING btree ("bank_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "documents_object_key_index" ON "documents" USING btree ("object_key");--> statement-breakpoint
CREATE INDEX "documents_request_id_index" ON "documents" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "documents_owner_id_index" ON "documents" USING btree ("owner_id");--> statement-breakpoint
CREATE UNIQUE INDEX "request_mutes_user_id_request_id_index" ON "request_mutes" USING btree ("user_id","request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "request_responses_request_id_donor_id_index" ON "request_responses" USING btree ("request_id","donor_id");--> statement-breakpoint
CREATE INDEX "request_responses_donor_id_index" ON "request_responses" USING btree ("donor_id");--> statement-breakpoint
CREATE INDEX "camp_slots_camp_id_starts_at_index" ON "camp_slots" USING btree ("camp_id","starts_at");--> statement-breakpoint
CREATE INDEX "camps_city_starts_at_index" ON "camps" USING btree ("city","starts_at");--> statement-breakpoint
CREATE INDEX "camps_bank_id_index" ON "camps" USING btree ("bank_id");--> statement-breakpoint
CREATE INDEX "appointments_bank_id_starts_at_index" ON "appointments" USING btree ("bank_id","starts_at");--> statement-breakpoint
CREATE INDEX "appointments_donor_id_starts_at_index" ON "appointments" USING btree ("donor_id","starts_at");--> statement-breakpoint
CREATE INDEX "appointments_camp_slot_id_index" ON "appointments" USING btree ("camp_slot_id");--> statement-breakpoint
CREATE INDEX "doctor_appointments_doctor_id_starts_at_index" ON "doctor_appointments" USING btree ("doctor_id","starts_at");--> statement-breakpoint
CREATE INDEX "doctor_appointments_patient_id_starts_at_index" ON "doctor_appointments" USING btree ("patient_id","starts_at");--> statement-breakpoint
CREATE INDEX "doctor_availability_doctor_id_weekday_index" ON "doctor_availability" USING btree ("doctor_id","weekday");--> statement-breakpoint
CREATE UNIQUE INDEX "doctors_registration_number_index" ON "doctors" USING btree ("registration_number");--> statement-breakpoint
CREATE INDEX "doctors_city_specialty_index" ON "doctors" USING btree ("city","specialty");--> statement-breakpoint
CREATE INDEX "prescriptions_doctor_appointment_id_index" ON "prescriptions" USING btree ("doctor_appointment_id");--> statement-breakpoint
CREATE INDEX "notifications_user_id_read_at_index" ON "notifications" USING btree ("user_id","read_at");--> statement-breakpoint
CREATE INDEX "notifications_user_id_created_at_index" ON "notifications" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "blog_posts_slug_index" ON "blog_posts" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "blog_posts_status_published_at_index" ON "blog_posts" USING btree ("status","published_at");--> statement-breakpoint
CREATE UNIQUE INDEX "badges_code_index" ON "badges" USING btree ("code");--> statement-breakpoint
CREATE INDEX "quest_points_user_id_created_at_index" ON "quest_points" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "squad_members_user_id_index" ON "squad_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "squads_invite_code_index" ON "squads" USING btree ("invite_code");--> statement-breakpoint
CREATE UNIQUE INDEX "rare_blood_types_code_index" ON "rare_blood_types" USING btree ("code");--> statement-breakpoint
CREATE INDEX "rare_donors_rare_type_id_index" ON "rare_donors" USING btree ("rare_type_id");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_type_entity_id_index" ON "audit_logs" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "audit_logs_actor_id_at_index" ON "audit_logs" USING btree ("actor_id","at");--> statement-breakpoint
CREATE INDEX "auth_events_user_id_at_index" ON "auth_events" USING btree ("user_id","at");--> statement-breakpoint
CREATE INDEX "contact_change_requests_user_id_index" ON "contact_change_requests" USING btree ("user_id");