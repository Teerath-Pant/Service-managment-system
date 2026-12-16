CREATE TYPE "franchise_status" AS ENUM('active', 'suspended', 'inactive');--> statement-breakpoint
ALTER TYPE "role" ADD VALUE 'franchise';--> statement-breakpoint
ALTER TYPE "role" ADD VALUE 'staff';--> statement-breakpoint
CREATE TABLE "franchise_areas" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"franchise_id" uuid NOT NULL,
	"postal_code" text NOT NULL CONSTRAINT "uq_franchise_areas_postal_code" UNIQUE
);
--> statement-breakpoint
CREATE TABLE "franchise_members" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL CONSTRAINT "uq_franchise_members_user_id" UNIQUE,
	"franchise_id" uuid NOT NULL,
	"full_name" text NOT NULL,
	"phone" text NOT NULL CONSTRAINT "uq_franchise_members_phone" UNIQUE,
	"designation" text,
	"permissions" jsonb DEFAULT '[]' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by" uuid
);
--> statement-breakpoint
CREATE TABLE "franchises" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"contact_phone" text NOT NULL,
	"contact_email" text NOT NULL CONSTRAINT "uq_franchises_contact_email" UNIQUE,
	"status" "franchise_status" DEFAULT 'active'::"franchise_status" NOT NULL,
	"commission_percentage" numeric(5,2) DEFAULT '0' NOT NULL,
	CONSTRAINT "ck_franchises_commission_0_to_100" CHECK ("commission_percentage" BETWEEN 0 AND 100)
);
--> statement-breakpoint
ALTER TABLE "partner_earnings" RENAME CONSTRAINT "ck_partner_earnings_platform_fee_less_than_gross_amount" TO "ck_partner_earnings_fees_less_than_gross_amount";--> statement-breakpoint
ALTER TABLE "audit_logs" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "banners" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "booking_assignments" ADD COLUMN "assigned_by" uuid;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "franchise_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "coupons" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD COLUMN "franchise_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD COLUMN "franchise_fee" numeric(12,2) DEFAULT '0' NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_payouts" ADD COLUMN "franchise_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD COLUMN "franchise_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD COLUMN "approved_by" uuid;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD COLUMN "assigned_staff_id" uuid;--> statement-breakpoint
CREATE INDEX "idx_audit_logs_franchise_id_created_at" ON "audit_logs" ("franchise_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_bookings_franchise_id_status" ON "bookings" ("franchise_id","status");--> statement-breakpoint
CREATE INDEX "idx_bookings_franchise_id_scheduled_at" ON "bookings" ("franchise_id","scheduled_at");--> statement-breakpoint
CREATE INDEX "idx_franchise_areas_franchise_id" ON "franchise_areas" ("franchise_id");--> statement-breakpoint
CREATE INDEX "idx_franchise_members_franchise_id" ON "franchise_members" ("franchise_id","is_active");--> statement-breakpoint
CREATE INDEX "idx_partner_payouts_partner_id" ON "partner_payouts" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_payouts_franchise_id" ON "partner_payouts" ("franchise_id");--> statement-breakpoint
CREATE INDEX "idx_partner_profiles_franchise_id_approval" ON "partner_profiles" ("franchise_id","approval_status");--> statement-breakpoint
CREATE INDEX "idx_support_tickets_franchise_id_status" ON "support_tickets" ("franchise_id","status");--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "banners" ADD CONSTRAINT "banners_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_assignments" ADD CONSTRAINT "booking_assignments_assigned_by_users_id_fkey" FOREIGN KEY ("assigned_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "coupons" ADD CONSTRAINT "coupons_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "franchise_areas" ADD CONSTRAINT "franchise_areas_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "franchise_members" ADD CONSTRAINT "franchise_members_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "franchise_members" ADD CONSTRAINT "franchise_members_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "franchise_members" ADD CONSTRAINT "franchise_members_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD CONSTRAINT "partner_earnings_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_payouts" ADD CONSTRAINT "partner_payouts_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD CONSTRAINT "partner_profiles_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD CONSTRAINT "partner_profiles_approved_by_users_id_fkey" FOREIGN KEY ("approved_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_staff_id_users_id_fkey" FOREIGN KEY ("assigned_staff_id") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" DROP CONSTRAINT "ck_partner_earnings_fees_less_than_gross_amount", ADD CONSTRAINT "ck_partner_earnings_fees_less_than_gross_amount" CHECK ("platform_fee" + "franchise_fee" <= "gross_amount");