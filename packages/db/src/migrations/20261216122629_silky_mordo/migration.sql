CREATE TYPE "franchise_service_status" AS ENUM('active', 'inactive', 'removed');--> statement-breakpoint
CREATE TABLE "franchise_services" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"franchise_id" uuid NOT NULL,
	"package_id" uuid NOT NULL,
	"status" "franchise_service_status" DEFAULT 'active'::"franchise_service_status" NOT NULL,
	CONSTRAINT "uq_franchise_services_franchise_id_package_id" UNIQUE("franchise_id","package_id")
);
--> statement-breakpoint
CREATE INDEX "idx_franchise_services_franchise_id_status" ON "franchise_services" ("franchise_id","status");--> statement-breakpoint
ALTER TABLE "franchise_services" ADD CONSTRAINT "franchise_services_franchise_id_franchises_id_fkey" FOREIGN KEY ("franchise_id") REFERENCES "franchises"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "franchise_services" ADD CONSTRAINT "franchise_services_package_id_service_packages_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE CASCADE;