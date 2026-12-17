CREATE TABLE "balance_adjustments" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid,
	"franchise_id" uuid,
	"kind" text NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"note" text,
	"created_by" uuid,
	CONSTRAINT "ck_balance_adjustments_amount_positive" CHECK ("amount" > 0),
	CONSTRAINT "ck_balance_adjustments_kind" CHECK ("kind" in ('recovery', 'write_off')),
	CONSTRAINT "ck_balance_adjustments_one_owner" CHECK (("partner_id" is not null) <> ("franchise_id" is not null))
);
--> statement-breakpoint
CREATE INDEX "idx_balance_adjustments_partner_id" ON "balance_adjustments" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_balance_adjustments_franchise_id" ON "balance_adjustments" ("franchise_id");--> statement-breakpoint
ALTER TABLE "balance_adjustments" ADD CONSTRAINT "balance_adjustments_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "balance_adjustments" ADD CONSTRAINT "balance_adjustments_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "balance_adjustments" ADD CONSTRAINT "balance_adjustments_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;