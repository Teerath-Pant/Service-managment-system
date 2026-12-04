-- PostGIS: distance + radius queries for partner <-> customer address.
CREATE EXTENSION IF NOT EXISTS postgis;
--> statement-breakpoint

-- Addresses: coordinates become required (a booking needs a location).
ALTER TABLE "addresses" ALTER COLUMN "latitude" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "addresses" ALTER COLUMN "longitude" SET NOT NULL;
--> statement-breakpoint

-- Partner base location is set once: no live tracking, so no last_seen_at.
-- The partner chooses how far they travel (1-25 km).
ALTER TABLE "partner_locations" DROP COLUMN "last_seen_at";
--> statement-breakpoint
ALTER TABLE "partner_locations" ADD COLUMN "service_radius_km" integer DEFAULT 10 NOT NULL;
--> statement-breakpoint
ALTER TABLE "partner_locations" ADD CONSTRAINT "ck_partner_locations_service_radius_km_1_to_25" CHECK ("partner_locations"."service_radius_km" BETWEEN 1 AND 25);
--> statement-breakpoint

-- geography(Point) generated from lat/lng: the API keeps using plain lat/lng,
-- queries use "location" (with the GIST index) for ST_DWithin / ST_Distance.
ALTER TABLE "addresses" ADD COLUMN "location" geography(Point, 4326)
  GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint("longitude"::float8, "latitude"::float8), 4326)::geography) STORED;
--> statement-breakpoint
ALTER TABLE "partner_locations" ADD COLUMN "location" geography(Point, 4326)
  GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint("longitude"::float8, "latitude"::float8), 4326)::geography) STORED;
--> statement-breakpoint
CREATE INDEX "idx_addresses_location" ON "addresses" USING gist ("location");
--> statement-breakpoint
CREATE INDEX "idx_partner_locations_location" ON "partner_locations" USING gist ("location");
