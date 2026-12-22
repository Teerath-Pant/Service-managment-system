CREATE TABLE "booking_start_otps" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL CONSTRAINT "uq_booking_start_otps_booking_id" UNIQUE,
	"code" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"send_count" integer DEFAULT 1 NOT NULL,
	"last_sent_at" timestamp NOT NULL,
	"verified_at" timestamp,
	CONSTRAINT "ck_booking_start_otps_attempts_non_negative" CHECK ("attempts" >= 0),
	CONSTRAINT "ck_booking_start_otps_send_count_positive" CHECK ("send_count" > 0)
);
--> statement-breakpoint
ALTER TABLE "booking_start_otps" ADD CONSTRAINT "booking_start_otps_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;