CREATE TABLE "banners" (
	"id" uuid PRIMARY KEY,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"title" text NOT NULL,
	"subtitle" text,
	"image" text,
	"sub_category_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_banners_sub_category_id" ON "banners" ("sub_category_id");--> statement-breakpoint
ALTER TABLE "banners" ADD CONSTRAINT "banners_sub_category_id_service_sub_categories_id_fkey" FOREIGN KEY ("sub_category_id") REFERENCES "service_sub_categories"("id") ON DELETE CASCADE;