CREATE TYPE "wallet_transaction_source" AS ENUM('refund', 'booking_payment', 'admin_adjustment');--> statement-breakpoint
CREATE TYPE "wallet_transaction_type" AS ENUM('credit', 'debit');--> statement-breakpoint
CREATE TABLE "wallet_transactions" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"wallet_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"type" "wallet_transaction_type" NOT NULL,
	"source" "wallet_transaction_source" NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"balance_after" numeric(12,2) NOT NULL,
	"booking_id" uuid,
	"reason" text NOT NULL,
	"created_by" uuid,
	CONSTRAINT "ck_wallet_transactions_amount_positive" CHECK ("amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "wallets" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL CONSTRAINT "uq_wallets_user_id" UNIQUE,
	"balance" numeric(12,2) DEFAULT '0' NOT NULL,
	CONSTRAINT "ck_wallets_balance_non_negative" CHECK ("balance" >= 0)
);
--> statement-breakpoint
CREATE INDEX "idx_wallet_transactions_user_id" ON "wallet_transactions" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "idx_wallet_transactions_booking_id" ON "wallet_transactions" ("booking_id");--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_wallet_id_wallets_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT;