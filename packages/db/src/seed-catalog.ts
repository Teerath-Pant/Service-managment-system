// Seeds only the service catalog (categories, sub-categories, packages,
// features, and add-ons) without creating dummy users, partners, or coupons.
// Safe to re-run: existing rows matched by slug/name are skipped.
import dotenv from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { seedCatalog } from "./catalog-seed";

dotenv.config({ path: "../../apps/server/.env" });

const { DATABASE_URL } = process.env;
if (typeof DATABASE_URL !== "string" || DATABASE_URL.length === 0) {
  throw new TypeError("DATABASE_URL is not defined");
}

const client = postgres(DATABASE_URL, { connection: { timezone: "UTC" } });
const db = drizzle({ client });

async function main() {
  try {
    const result = await seedCatalog(db);
    console.log(
      result.totalCreated > 0
        ? `Catalog seed done: ${result.categories} categories, ${result.subCategories} sub-categories, ${result.packages} packages added.`
        : "Catalog seed: everything already present, nothing added."
    );
  } catch (error: unknown) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

await main();
