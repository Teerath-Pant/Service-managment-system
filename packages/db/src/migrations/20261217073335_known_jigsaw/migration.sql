ALTER TYPE "earnings_status" ADD VALUE 'reversed';--> statement-breakpoint
CREATE TABLE "franchise_payouts" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"franchise_id" uuid NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"status" "payout_status" NOT NULL,
	"reference_id" text,
	"processed_at" timestamp,
	"requested_by" uuid,
	CONSTRAINT "ck_franchise_payouts_amount_positive" CHECK ("amount" > 0)
);
--> statement-breakpoint
ALTER TABLE "franchise_services" ADD COLUMN "price_override_base" numeric(12,2);--> statement-breakpoint
ALTER TABLE "franchise_services" ADD COLUMN "price_override_discount" numeric(12,2);--> statement-breakpoint
ALTER TABLE "franchises" ADD COLUMN "partner_share_percentage" numeric(5,2);--> statement-breakpoint
ALTER TABLE "franchises" ADD COLUMN "payout_bank" jsonb;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD COLUMN "available_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD COLUMN "reversed_after_release" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD COLUMN "reversed_at" timestamp;--> statement-breakpoint
ALTER TABLE "platform_settings" ADD COLUMN "partner_share_percentage" numeric(5,2) DEFAULT '80' NOT NULL;--> statement-breakpoint
ALTER TABLE "platform_settings" ADD COLUMN "hold_days" integer DEFAULT 7 NOT NULL;--> statement-breakpoint
ALTER TABLE "service_categories" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "service_packages" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
ALTER TABLE "service_sub_categories" ADD COLUMN "franchise_id" uuid;--> statement-breakpoint
CREATE INDEX "idx_franchise_payouts_franchise_id" ON "franchise_payouts" ("franchise_id");--> statement-breakpoint
ALTER TABLE "franchise_payouts" ADD CONSTRAINT "franchise_payouts_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "franchise_payouts" ADD CONSTRAINT "franchise_payouts_requested_by_users_id_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "service_categories" ADD CONSTRAINT "service_categories_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_packages" ADD CONSTRAINT "service_packages_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_sub_categories" ADD CONSTRAINT "service_sub_categories_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "platform_settings" ADD CONSTRAINT "ck_platform_settings_partner_share_0_to_100" CHECK ("partner_share_percentage" BETWEEN 0 AND 100);