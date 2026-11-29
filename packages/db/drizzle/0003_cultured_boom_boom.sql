CREATE TYPE "public"."appointment_status" AS ENUM('scheduled', 'completed', 'cancelled', 'no_show');--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"donor_id" uuid NOT NULL,
	"bank_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"status" "appointment_status" DEFAULT 'scheduled' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "blood_banks" ADD COLUMN "donation_opens" time DEFAULT '09:00' NOT NULL;--> statement-breakpoint
ALTER TABLE "blood_banks" ADD COLUMN "donation_closes" time DEFAULT '17:00' NOT NULL;--> statement-breakpoint
ALTER TABLE "blood_banks" ADD COLUMN "slot_capacity" integer DEFAULT 4 NOT NULL;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_donor_id_users_id_fk" FOREIGN KEY ("donor_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_bank_id_blood_banks_id_fk" FOREIGN KEY ("bank_id") REFERENCES "public"."blood_banks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "appointments_bank_id_starts_at_status_index" ON "appointments" USING btree ("bank_id","starts_at","status");--> statement-breakpoint
CREATE INDEX "appointments_donor_id_starts_at_index" ON "appointments" USING btree ("donor_id","starts_at");