CREATE TYPE "public"."health_outcome" AS ENUM('ok', 'wait', 'cannot_donate');--> statement-breakpoint
CREATE TABLE "health_questionnaires" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"version" smallint NOT NULL,
	"answers" jsonb NOT NULL,
	"outcome" "health_outcome" NOT NULL,
	"result" jsonb NOT NULL,
	"answered_on" date NOT NULL
);
--> statement-breakpoint
ALTER TABLE "health_questionnaires" ADD CONSTRAINT "health_questionnaires_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "health_questionnaires_user_id_index" ON "health_questionnaires" USING btree ("user_id");