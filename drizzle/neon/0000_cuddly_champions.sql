CREATE SCHEMA IF NOT EXISTS "Tivoro";
--> statement-breakpoint
CREATE TABLE "Tivoro"."enquiries" (
	"id" text PRIMARY KEY NOT NULL,
	"submission_id" text NOT NULL,
	"name" text NOT NULL,
	"business" text NOT NULL,
	"email" text NOT NULL,
	"service" text NOT NULL,
	"message" text NOT NULL,
	"status" text NOT NULL,
	"created_at" text NOT NULL,
	"updated_at" text NOT NULL,
	"updated_by" text,
	"payload_hash" text NOT NULL,
	"notification_state" text NOT NULL,
	"notification_error" text
);
--> statement-breakpoint
CREATE TABLE "Tivoro"."enquiry_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"attempts" integer NOT NULL,
	"expires_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "Tivoro"."internship_applications" (
	"id" text PRIMARY KEY NOT NULL,
	"submission_id" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"college" text NOT NULL,
	"education" text NOT NULL,
	"work_mode" text NOT NULL,
	"focus" text NOT NULL,
	"portfolio" text NOT NULL,
	"note" text NOT NULL,
	"consent_at" text NOT NULL,
	"status" text NOT NULL,
	"created_at" text NOT NULL,
	"payload_hash" text NOT NULL,
	"resume_filename" text,
	"resume_mime_type" text,
	"resume_size" integer,
	"resume_data" "bytea"
);
--> statement-breakpoint
CREATE TABLE "Tivoro"."tivoro_migrations" (
	"key" text PRIMARY KEY NOT NULL,
	"completed_at" text NOT NULL,
	"details" text DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "enquiries_submission_unique" ON "Tivoro"."enquiries" USING btree ("submission_id");--> statement-breakpoint
CREATE INDEX "enquiries_created_index" ON "Tivoro"."enquiries" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "enquiries_status_index" ON "Tivoro"."enquiries" USING btree ("status");--> statement-breakpoint
CREATE INDEX "enquiry_limits_expiry_index" ON "Tivoro"."enquiry_limits" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "internship_submission_unique" ON "Tivoro"."internship_applications" USING btree ("submission_id");--> statement-breakpoint
CREATE INDEX "internship_created_index" ON "Tivoro"."internship_applications" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "internship_status_index" ON "Tivoro"."internship_applications" USING btree ("status");
