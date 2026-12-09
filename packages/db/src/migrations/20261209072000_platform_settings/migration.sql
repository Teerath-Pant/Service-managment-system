CREATE TABLE "platform_settings" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"commission_percentage" numeric(5,2) DEFAULT '10' NOT NULL,
	CONSTRAINT "ck_platform_settings_commission_0_to_100" CHECK ("commission_percentage" BETWEEN 0 AND 100)
);
