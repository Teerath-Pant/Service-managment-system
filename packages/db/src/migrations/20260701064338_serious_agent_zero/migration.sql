CREATE TYPE "booking_assignment_status" AS ENUM('assigned', 'accepted', 'rejected', 'expired');--> statement-breakpoint
CREATE TYPE "booking_image_type" AS ENUM('before', 'after', 'issue', 'completion');--> statement-breakpoint
CREATE TYPE "booking_status" AS ENUM('pending', 'assigned', 'accepted', 'partner_arrived', 'in_progress', 'completed', 'cancelled', 'refunded');--> statement-breakpoint
CREATE TYPE "day_of_week" AS ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');--> statement-breakpoint
CREATE TYPE "device_type" AS ENUM('ios', 'android', 'web');--> statement-breakpoint
CREATE TYPE "discount_type" AS ENUM('fixed', 'percentage');--> statement-breakpoint
CREATE TYPE "document_type" AS ENUM('aadhaar', 'pan', 'passport', 'driving_license');--> statement-breakpoint
CREATE TYPE "earnings_status" AS ENUM('pending', 'settled');--> statement-breakpoint
CREATE TYPE "gender" AS ENUM('male', 'female', 'non_binary', 'prefer_not_to_say');--> statement-breakpoint
CREATE TYPE "notification_delivery_status" AS ENUM('sent', 'failed', 'delivered');--> statement-breakpoint
CREATE TYPE "notification_type" AS ENUM('booking', 'payment', 'promotion', 'system');--> statement-breakpoint
CREATE TYPE "partner_approval_status" AS ENUM('pending', 'approved', 'rejected', 'suspended');--> statement-breakpoint
CREATE TYPE "partner_status" AS ENUM('active', 'inactive', 'blocked');--> statement-breakpoint
CREATE TYPE "payment_status" AS ENUM('pending', 'success', 'failed', 'refunded');--> statement-breakpoint
CREATE TYPE "payout_status" AS ENUM('pending', 'processing', 'paid', 'failed');--> statement-breakpoint
CREATE TYPE "refund_status" AS ENUM('pending', 'processed', 'failed');--> statement-breakpoint
CREATE TYPE "role" AS ENUM('customer', 'partner', 'admin');--> statement-breakpoint
CREATE TYPE "ticket_priority" AS ENUM('low', 'medium', 'high', 'urgent');--> statement-breakpoint
CREATE TYPE "ticket_status" AS ENUM('open', 'in_progress', 'resolved', 'closed');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" uuid NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text
);
--> statement-breakpoint
CREATE TABLE "addresses" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"label" text,
	"full_name" text NOT NULL,
	"phone" text NOT NULL,
	"address_line1" text NOT NULL,
	"address_line2" text,
	"landmark" text,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"country" text NOT NULL,
	"postal_code" text NOT NULL,
	"latitude" numeric(10,7),
	"longitude" numeric(10,7),
	"is_default" boolean DEFAULT false NOT NULL,
	CONSTRAINT "ck_addresses_latitude_between_minus_90_and_90" CHECK ("latitude" BETWEEN -90 AND 90),
	CONSTRAINT "ck_addresses_longitude_between_minus_180_and_180" CHECK ("longitude" BETWEEN -180 AND 180)
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" uuid,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "booking_addons" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_item_id" uuid NOT NULL,
	"addon_id" uuid NOT NULL,
	"price" numeric(12,2) NOT NULL,
	CONSTRAINT "ck_booking_addons_price_not_negative" CHECK ("price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking_assignments" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"assigned_at" timestamp NOT NULL,
	"accepted_at" timestamp,
	"rejected_at" timestamp,
	"status" "booking_assignment_status" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "booking_cancellations" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL CONSTRAINT "uq_booking_cancellations_booking_id" UNIQUE,
	"cancelled_by" uuid,
	"reason" text NOT NULL,
	"refund_amount" numeric(12,2),
	"cancelled_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_booking_cancellations_refund_amount_non_negative" CHECK ("refund_amount" IS NULL OR "refund_amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking_images" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"uploaded_by" uuid,
	"image_url" text NOT NULL,
	"type" "booking_image_type" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "booking_items" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"package_id" uuid NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unit_price" numeric(12,2) NOT NULL,
	"total_price" numeric(12,2) NOT NULL,
	CONSTRAINT "ck_booking_items_quantity_positive" CHECK ("quantity" > 0),
	CONSTRAINT "ck_booking_items_unit_price_non_negative" CHECK ("unit_price" >= 0),
	CONSTRAINT "ck_booking_items_total_price_non_negative" CHECK ("total_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking_reschedules" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"old_slot" timestamp NOT NULL,
	"new_slot" timestamp NOT NULL,
	"rescheduled_by" uuid,
	"reason" text,
	CONSTRAINT "ck_booking_reschedules_slot_changed" CHECK ("old_slot" <> "new_slot")
);
--> statement-breakpoint
CREATE TABLE "booking_status_history" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"old_status" "booking_status",
	"new_status" "booking_status" NOT NULL,
	"changed_by" uuid
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_number" text NOT NULL CONSTRAINT "uq_bookings_booking_number" UNIQUE,
	"customer_id" uuid NOT NULL,
	"address_id" uuid NOT NULL,
	"scheduled_at" timestamp NOT NULL,
	"status" "booking_status" DEFAULT 'pending'::"booking_status" NOT NULL,
	"subtotal" numeric(12,2) NOT NULL,
	"discount_amount" numeric(12,2) DEFAULT '0' NOT NULL,
	"tax_amount" numeric(12,2) DEFAULT '0' NOT NULL,
	"coupon_id" uuid,
	"total_amount" numeric(12,2) NOT NULL,
	"notes" text,
	"cancel_reason" text,
	CONSTRAINT "ck_bookings_subtotal_non_negative" CHECK ("subtotal" >= 0),
	CONSTRAINT "ck_bookings_discount_amount_non_negative" CHECK ("discount_amount" >= 0),
	CONSTRAINT "ck_bookings_tax_amount_non_negative" CHECK ("tax_amount" >= 0),
	CONSTRAINT "ck_bookings_total_amount_non_negative" CHECK ("total_amount" >= 0),
	CONSTRAINT "ck_bookings_discount_amount_less_than_subtotal" CHECK ("discount_amount" <= "subtotal")
);
--> statement-breakpoint
CREATE TABLE "coupon_usages" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"coupon_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"booking_id" uuid NOT NULL CONSTRAINT "uq_coupon_usages_booking_id" UNIQUE,
	"used_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "coupons" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"code" text NOT NULL CONSTRAINT "uq_coupons_code" UNIQUE,
	"title" text NOT NULL,
	"discount_type" "discount_type" NOT NULL,
	"discount_value" numeric(12,2) NOT NULL,
	"max_discount" numeric(12,2),
	"minimum_order" numeric(12,2) DEFAULT '0' NOT NULL,
	"usage_limit" integer,
	"used_count" integer DEFAULT 0 NOT NULL,
	"starts_at" timestamp NOT NULL,
	"expires_at" timestamp NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "ck_coupons_discount_value_non_negative" CHECK ("discount_value" >= 0),
	CONSTRAINT "ck_coupons_max_discount_non_negative" CHECK ("max_discount" >= 0),
	CONSTRAINT "ck_coupons_minimum_order_non_negative" CHECK ("minimum_order" >= 0),
	CONSTRAINT "ck_coupons_used_count_non_negative" CHECK ("used_count" >= 0),
	CONSTRAINT "ck_coupons_usage_limit_positive" CHECK ("usage_limit" IS NULL OR "usage_limit" > 0)
);
--> statement-breakpoint
CREATE TABLE "customer_profiles" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL CONSTRAINT "uq_customer_profiles_user_id" UNIQUE,
	"gender" "gender",
	"dob" date,
	"default_address_id" uuid
);
--> statement-breakpoint
CREATE TABLE "device_tokens" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"device_type" "device_type" NOT NULL,
	"push_token" text NOT NULL CONSTRAINT "uq_device_tokens_push_token" UNIQUE,
	"last_used_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "notification_logs" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"notification_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"status" "notification_delivery_status" NOT NULL,
	"response" jsonb
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"type" "notification_type" NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"read_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "package_addons" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"package_id" uuid NOT NULL,
	"name" text NOT NULL,
	"price" numeric(12,2) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "ck_package_addons_price_non_negative" CHECK ("price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "package_features" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"package_id" uuid NOT NULL,
	"title" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "uq_package_features_package_id_title" UNIQUE("package_id","title")
);
--> statement-breakpoint
CREATE TABLE "partner_availability" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"day_of_week" "day_of_week" NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	CONSTRAINT "uq_partner_availability" UNIQUE("partner_id","day_of_week"),
	CONSTRAINT "ck_partner_availability_start_time_before_end_time" CHECK ("start_time" < "end_time")
);
--> statement-breakpoint
CREATE TABLE "partner_bank_accounts" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"account_holder_name" text NOT NULL,
	"account_number" text NOT NULL CONSTRAINT "uq_partner_bank_accounts_account_number" UNIQUE,
	"ifsc_code" text NOT NULL,
	"bank_name" text NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"verified" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "partner_documents" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"document_type" "document_type" NOT NULL,
	"document_number" text NOT NULL,
	"front_image" text NOT NULL,
	"back_image" text,
	"verified" boolean DEFAULT false NOT NULL,
	"verified_by" uuid,
	"verified_at" timestamp,
	CONSTRAINT "uq_partner_documents_document_type_document_number" UNIQUE("document_type","document_number")
);
--> statement-breakpoint
CREATE TABLE "partner_earnings" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"booking_id" uuid NOT NULL CONSTRAINT "uq_partner_earnings_booking_id" UNIQUE,
	"gross_amount" numeric(12,2) NOT NULL,
	"platform_fee" numeric(12,2) NOT NULL,
	"net_amount" numeric(12,2) NOT NULL,
	"status" "earnings_status" NOT NULL,
	CONSTRAINT "ck_partner_earnings_gross_amount_non_negative" CHECK ("gross_amount" >= 0),
	CONSTRAINT "ck_partner_earnings_platform_fee_non_negative" CHECK ("platform_fee" >= 0),
	CONSTRAINT "ck_partner_earnings_net_amount_non_negative" CHECK ("net_amount" >= 0),
	CONSTRAINT "ck_partner_earnings_platform_fee_less_than_gross_amount" CHECK ("platform_fee" <= "gross_amount")
);
--> statement-breakpoint
CREATE TABLE "partner_locations" (
	"partner_id" uuid PRIMARY KEY,
	"latitude" numeric(10,7) NOT NULL,
	"longitude" numeric(10,7) NOT NULL,
	"last_seen_at" timestamp NOT NULL,
	CONSTRAINT "ck_partner_locations_latitude_between_minus_90_and_90" CHECK ("latitude" BETWEEN -90 AND 90),
	CONSTRAINT "ck_partner_locations_longitude_between_minus_180_and_180" CHECK ("longitude" BETWEEN -180 AND 180)
);
--> statement-breakpoint
CREATE TABLE "partner_payouts" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"status" "payout_status" NOT NULL,
	"reference_id" text,
	"processed_at" timestamp,
	CONSTRAINT "ck_partner_payouts_amount_positive" CHECK ("amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "partner_profiles" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL CONSTRAINT "uq_partner_profiles_user_id" UNIQUE,
	"full_name" text NOT NULL,
	"phone" text NOT NULL CONSTRAINT "uq_partner_profiles_phone" UNIQUE,
	"alternate_phone" text,
	"bio" text,
	"experience_years" integer DEFAULT 0 NOT NULL,
	"status" "partner_status" DEFAULT 'active'::"partner_status" NOT NULL,
	"approval_status" "partner_approval_status" DEFAULT 'pending'::"partner_approval_status" NOT NULL,
	"average_rating" numeric(3,2) DEFAULT '0' NOT NULL,
	"total_reviews" integer DEFAULT 0 NOT NULL,
	"completed_jobs" integer DEFAULT 0 NOT NULL,
	"commission_percentage" numeric(5,2) DEFAULT '10' NOT NULL,
	"online_status" boolean DEFAULT false NOT NULL,
	CONSTRAINT "ck_partner_profiles_experience_years_non_negative" CHECK ("experience_years" >= 0),
	CONSTRAINT "ck_partner_profiles_average_rating_0_to_5" CHECK ("average_rating" BETWEEN 0 AND 5),
	CONSTRAINT "ck_partner_profiles_commission_percentage_0_to_100" CHECK ("commission_percentage" BETWEEN 0 AND 100),
	CONSTRAINT "ck_partner_profiles_total_reviews_non_negative" CHECK ("total_reviews" >= 0),
	CONSTRAINT "ck_partner_profiles_completed_jobs_non_negative" CHECK ("completed_jobs" >= 0)
);
--> statement-breakpoint
CREATE TABLE "partner_services" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"partner_id" uuid NOT NULL,
	"package_id" uuid NOT NULL,
	"custom_price" numeric(12,2),
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "uq_partner_services_partner_package" UNIQUE("partner_id","package_id"),
	CONSTRAINT "ck_partner_services_custom_price_non_negative" CHECK ("custom_price" IS NULL OR "custom_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"currency" varchar(3) DEFAULT 'INR' NOT NULL,
	"gateway" text NOT NULL,
	"gateway_transaction_id" text CONSTRAINT "uq_payments_gateway_transaction_id" UNIQUE,
	"payment_status" "payment_status" NOT NULL,
	"paid_at" timestamp,
	CONSTRAINT "ck_payments_amount_non_negative" CHECK ("amount" >= 0),
	CONSTRAINT "ck_payments_currency" CHECK ("currency" = 'INR')
);
--> statement-breakpoint
CREATE TABLE "refunds" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"payment_id" uuid NOT NULL,
	"amount" numeric(12,2) NOT NULL,
	"reason" text,
	"status" "refund_status" NOT NULL,
	CONSTRAINT "ck_refunds_amount_non_negative" CHECK ("amount" >= 0)
);
--> statement-breakpoint
CREATE TABLE "review_images" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"review_id" uuid NOT NULL,
	"image_url" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"booking_id" uuid NOT NULL CONSTRAINT "uq_reviews_booking_id" UNIQUE,
	"customer_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	"review" text,
	CONSTRAINT "ck_reviews_rating_1_to_5" CHECK ("rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE TABLE "service_categories" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" text NOT NULL CONSTRAINT "uq_service_categories_name" UNIQUE,
	"slug" text NOT NULL CONSTRAINT "uq_service_categories_slug" UNIQUE,
	"icon" text,
	"image" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_packages" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"subcategory_id" uuid NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"duration_minutes" integer NOT NULL,
	"base_price" numeric(12,2) NOT NULL,
	"discount_price" numeric(12,2),
	"tax_percentage" numeric(5,2) DEFAULT '18' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "uq_service_packages_subcategory_id_name" UNIQUE("subcategory_id","name"),
	CONSTRAINT "ck_service_packages_duration_minutes_positive" CHECK ("duration_minutes" > 0),
	CONSTRAINT "ck_service_packages_base_price_non_negative" CHECK ("base_price" >= 0),
	CONSTRAINT "ck_service_packages_discount_price_non_negative" CHECK ("discount_price" >= 0),
	CONSTRAINT "ck_service_packages_tax_percentage_non_negative" CHECK ("tax_percentage" >= 0),
	CONSTRAINT "ck_service_packages_discount_price_less_than_or_equal_to_base_price" CHECK ("discount_price" <= "base_price")
);
--> statement-breakpoint
CREATE TABLE "service_sub_categories" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"category_id" uuid NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL CONSTRAINT "uq_service_sub_categories_slug" UNIQUE,
	"description" text,
	"image" text,
	"is_active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "uq_service_sub_categories_category_id_name" UNIQUE("category_id","name")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL CONSTRAINT "uq_session_token" UNIQUE,
	"ip_address" text,
	"user_agent" text,
	"user_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "support_messages" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"sender_id" uuid NOT NULL,
	"message" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "support_tickets" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"user_id" uuid NOT NULL,
	"booking_id" uuid,
	"subject" text NOT NULL,
	"description" text NOT NULL,
	"status" "ticket_status" DEFAULT 'open'::"ticket_status" NOT NULL,
	"priority" "ticket_priority" DEFAULT 'medium'::"ticket_priority" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL CONSTRAINT "uq_users_email" UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"phone" text CONSTRAINT "uq_users_phone" UNIQUE,
	"image" text,
	"role" "role" DEFAULT 'customer'::"role" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_account_user_id" ON "accounts" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uqx_addresses_user_id_is_default" ON "addresses" ("user_id") WHERE "is_default" = true;--> statement-breakpoint
CREATE INDEX "idx_addresses_user_id" ON "addresses" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_addresses_user_id_is_default" ON "addresses" ("user_id","is_default");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_user_id" ON "audit_logs" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_audit_logs_entity" ON "audit_logs" ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "idx_booking_addons_booking_item_id" ON "booking_addons" ("booking_item_id");--> statement-breakpoint
CREATE INDEX "idx_booking_addons_addon_id" ON "booking_addons" ("addon_id");--> statement-breakpoint
CREATE INDEX "idx_booking_assignments_booking_id" ON "booking_assignments" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_booking_assignments_partner_id" ON "booking_assignments" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_booking_assignments_status" ON "booking_assignments" ("status");--> statement-breakpoint
CREATE INDEX "idx_booking_assignments_partner_id_status" ON "booking_assignments" ("partner_id","status");--> statement-breakpoint
CREATE INDEX "idx_booking_images_booking_id" ON "booking_images" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_booking_images_uploaded_by" ON "booking_images" ("uploaded_by");--> statement-breakpoint
CREATE INDEX "idx_booking_items_booking_id" ON "booking_items" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_booking_items_package_id" ON "booking_items" ("package_id");--> statement-breakpoint
CREATE INDEX "idx_booking_reschedules_booking_id" ON "booking_reschedules" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_booking_status_history_booking_id" ON "booking_status_history" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_bookings_customer_id" ON "bookings" ("customer_id");--> statement-breakpoint
CREATE INDEX "idx_bookings_status" ON "bookings" ("status");--> statement-breakpoint
CREATE INDEX "idx_bookings_scheduled_at" ON "bookings" ("scheduled_at");--> statement-breakpoint
CREATE INDEX "idx_bookings_customer_id_status" ON "bookings" ("customer_id","status");--> statement-breakpoint
CREATE INDEX "idx_bookings_created_at" ON "bookings" ("created_at");--> statement-breakpoint
CREATE INDEX "idx_notification_logs_notification_id" ON "notification_logs" ("notification_id");--> statement-breakpoint
CREATE INDEX "idx_notifications_user_id" ON "notifications" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_notifications_user_id_is_read" ON "notifications" ("user_id","is_read");--> statement-breakpoint
CREATE INDEX "idx_package_addons_package_id" ON "package_addons" ("package_id");--> statement-breakpoint
CREATE INDEX "idx_package_features_package_id" ON "package_features" ("package_id");--> statement-breakpoint
CREATE INDEX "idx_partner_bank_accounts_partner_id" ON "partner_bank_accounts" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_documents_partner_id" ON "partner_documents" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_documents_document_type" ON "partner_documents" ("document_type");--> statement-breakpoint
CREATE INDEX "idx_partner_profiles_approval_status" ON "partner_profiles" ("approval_status");--> statement-breakpoint
CREATE INDEX "idx_partner_profiles_status" ON "partner_profiles" ("status");--> statement-breakpoint
CREATE INDEX "idx_partner_services_partner_id" ON "partner_services" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_partner_services_package_id" ON "partner_services" ("package_id");--> statement-breakpoint
CREATE INDEX "idx_payments_booking_id" ON "payments" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_payments_customer_id" ON "payments" ("customer_id");--> statement-breakpoint
CREATE INDEX "idx_payments_payment_status" ON "payments" ("payment_status");--> statement-breakpoint
CREATE INDEX "idx_refunds_payment_id" ON "refunds" ("payment_id");--> statement-breakpoint
CREATE INDEX "idx_review_images_review_id" ON "review_images" ("review_id");--> statement-breakpoint
CREATE INDEX "idx_reviews_partner_id" ON "reviews" ("partner_id");--> statement-breakpoint
CREATE INDEX "idx_reviews_customer_id" ON "reviews" ("customer_id");--> statement-breakpoint
CREATE INDEX "idx_service_packages_subcategory_id" ON "service_packages" ("subcategory_id");--> statement-breakpoint
CREATE INDEX "idx_service_sub_categories_category_id" ON "service_sub_categories" ("category_id");--> statement-breakpoint
CREATE INDEX "idx_session_user_id" ON "sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_support_messages_ticket_id" ON "support_messages" ("ticket_id");--> statement-breakpoint
CREATE INDEX "idx_support_messages_sender_id" ON "support_messages" ("sender_id");--> statement-breakpoint
CREATE INDEX "idx_support_tickets_user_id" ON "support_tickets" ("user_id");--> statement-breakpoint
CREATE INDEX "idx_support_tickets_booking_id" ON "support_tickets" ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_support_tickets_status" ON "support_tickets" ("status");--> statement-breakpoint
CREATE INDEX "idx_verification_identifier" ON "verifications" ("identifier");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "addresses" ADD CONSTRAINT "addresses_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking_addons" ADD CONSTRAINT "booking_addons_booking_item_id_booking_items_id_fkey" FOREIGN KEY ("booking_item_id") REFERENCES "booking_items"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_addons" ADD CONSTRAINT "booking_addons_addon_id_package_addons_id_fkey" FOREIGN KEY ("addon_id") REFERENCES "package_addons"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "booking_assignments" ADD CONSTRAINT "booking_assignments_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_assignments" ADD CONSTRAINT "booking_assignments_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "booking_cancellations" ADD CONSTRAINT "booking_cancellations_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_cancellations" ADD CONSTRAINT "booking_cancellations_cancelled_by_users_id_fkey" FOREIGN KEY ("cancelled_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking_images" ADD CONSTRAINT "booking_images_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_images" ADD CONSTRAINT "booking_images_uploaded_by_users_id_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_items" ADD CONSTRAINT "booking_items_package_id_service_packages_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "booking_reschedules" ADD CONSTRAINT "booking_reschedules_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_reschedules" ADD CONSTRAINT "booking_reschedules_rescheduled_by_users_id_fkey" FOREIGN KEY ("rescheduled_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "booking_status_history" ADD CONSTRAINT "booking_status_history_changed_by_users_id_fkey" FOREIGN KEY ("changed_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_users_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_address_id_addresses_id_fkey" FOREIGN KEY ("address_id") REFERENCES "addresses"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_coupon_id_coupons_id_fkey" FOREIGN KEY ("coupon_id") REFERENCES "coupons"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "coupon_usages" ADD CONSTRAINT "coupon_usages_coupon_id_coupons_id_fkey" FOREIGN KEY ("coupon_id") REFERENCES "coupons"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "coupon_usages" ADD CONSTRAINT "coupon_usages_customer_id_users_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "coupon_usages" ADD CONSTRAINT "coupon_usages_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD CONSTRAINT "customer_profiles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD CONSTRAINT "customer_profiles_default_address_id_addresses_id_fkey" FOREIGN KEY ("default_address_id") REFERENCES "addresses"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "device_tokens" ADD CONSTRAINT "device_tokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notification_logs" ADD CONSTRAINT "notification_logs_notification_id_notifications_id_fkey" FOREIGN KEY ("notification_id") REFERENCES "notifications"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "package_addons" ADD CONSTRAINT "package_addons_package_id_service_packages_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "package_features" ADD CONSTRAINT "package_features_package_id_service_packages_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_availability" ADD CONSTRAINT "partner_availability_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_bank_accounts" ADD CONSTRAINT "partner_bank_accounts_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_documents" ADD CONSTRAINT "partner_documents_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_documents" ADD CONSTRAINT "partner_documents_verified_by_users_id_fkey" FOREIGN KEY ("verified_by") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD CONSTRAINT "partner_earnings_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_earnings" ADD CONSTRAINT "partner_earnings_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_locations" ADD CONSTRAINT "partner_locations_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_payouts" ADD CONSTRAINT "partner_payouts_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "partner_profiles" ADD CONSTRAINT "partner_profiles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_services" ADD CONSTRAINT "partner_services_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "partner_services" ADD CONSTRAINT "partner_services_package_id_service_packages_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_customer_id_users_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "refunds" ADD CONSTRAINT "refunds_payment_id_payments_id_fkey" FOREIGN KEY ("payment_id") REFERENCES "payments"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "review_images" ADD CONSTRAINT "review_images_review_id_reviews_id_fkey" FOREIGN KEY ("review_id") REFERENCES "reviews"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_customer_id_users_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_partner_id_partner_profiles_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "partner_profiles"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "service_packages" ADD CONSTRAINT "service_packages_subcategory_id_service_sub_categories_id_fkey" FOREIGN KEY ("subcategory_id") REFERENCES "service_sub_categories"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "service_sub_categories" ADD CONSTRAINT "service_sub_categories_category_id_service_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "service_categories"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_ticket_id_support_tickets_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "support_messages" ADD CONSTRAINT "support_messages_sender_id_users_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id") ON DELETE SET NULL;