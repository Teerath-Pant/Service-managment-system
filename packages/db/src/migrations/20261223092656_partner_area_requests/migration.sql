CREATE TYPE "partner_area_request_status" AS ENUM('pending', 'approved', 'rejected', 'cancelled');--> statement-breakpoint
CREATE TABLE "partner_area_requests" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"from_postal_code" text,
	"from_franchise_id" uuid NOT NULL,
	"to_postal_code" text NOT NULL,
	"to_franchise_id" uuid NOT NULL,
	"status" "partner_area_request_status" DEFAULT 'pending'::"partner_area_request_status" NOT NULL,
	"reviewed_by" uuid,
	"reviewed_at" timestamp,
	"rejection_reason" text
);
--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD COLUMN "postal_code" text;--> statement-breakpoint
CREATE UNIQUE INDEX "uqx_partner_area_requests_one_pending" ON "partner_area_requests" ("partner_id") WHERE "status" = 'pending';--> statement-breakpoint
CREATE INDEX "idx_partner_area_requests_status" ON "partner_area_requests" ("status");--> statement-breakpoint
CREATE INDEX "idx_partner_area_requests_partner_id" ON "partner_area_requests" ("partner_id");--> statement-breakpoint
ALTER TABLE "partner_area_requests" ADD CONSTRAINT "partner_area_requests_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_area_requests" ADD CONSTRAINT "partner_area_requests_from_franchise_id_franchises_id_fkey" FOREIGN KEY ("from_franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_area_requests" ADD CONSTRAINT "partner_area_requests_to_franchise_id_franchises_id_fkey" FOREIGN KEY ("to_franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_area_requests" ADD CONSTRAINT "partner_area_requests_reviewed_by_users_id_fkey" FOREIGN KEY ("reviewed_by") REFERENCES "users"("id") ON DELETE SET NULL;