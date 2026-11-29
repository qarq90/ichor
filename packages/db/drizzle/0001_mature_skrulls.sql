CREATE TYPE "public"."component" AS ENUM('whole_blood', 'packed_rbc', 'platelets', 'ffp');--> statement-breakpoint
CREATE TYPE "public"."document_mime" AS ENUM('application/pdf', 'image/jpeg', 'image/png');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('pending', 'approved', 'fulfilled', 'rejected', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."response_status" AS ENUM('offered', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."urgency" AS ENUM('normal', 'urgent', 'critical');--> statement-breakpoint
CREATE TABLE "blood_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"requester_id" uuid NOT NULL,
	"patient_name" text NOT NULL,
	"blood_group" "blood_group" NOT NULL,
	"component" "component" NOT NULL,
	"units_needed" integer NOT NULL,
	"urgency" "urgency" NOT NULL,
	"status" "request_status" DEFAULT 'pending' NOT NULL,
	"hospital_name" text NOT NULL,
	"city" text NOT NULL,
	"latitude" double precision,
	"longitude" double precision,
	"contact_phone" text NOT NULL,
	"needed_by" date,
	"notes" text,
	"document_key" text,
	"document_cid" text,
	"document_mime" "document_mime",
	"document_size" integer,
	"document_uploaded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "request_responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"donor_id" uuid NOT NULL,
	"status" "response_status" DEFAULT 'offered' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "request_responses_requestId_donorId_unique" UNIQUE("request_id","donor_id")
);
--> statement-breakpoint
ALTER TABLE "blood_requests" ADD CONSTRAINT "blood_requests_requester_id_users_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_responses" ADD CONSTRAINT "request_responses_request_id_blood_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."blood_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_responses" ADD CONSTRAINT "request_responses_donor_id_users_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "blood_requests_status_blood_group_city_index" ON "blood_requests" USING btree ("status","blood_group","city");--> statement-breakpoint
CREATE INDEX "blood_requests_requester_id_index" ON "blood_requests" USING btree ("requester_id");--> statement-breakpoint
CREATE INDEX "request_responses_donor_id_index" ON "request_responses" USING btree ("donor_id");