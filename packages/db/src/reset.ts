// Empties every table in the database (the tables stay, only the rows go).
// Run `pnpm db:seed` afterwards to get the dummy data back, or use
// `pnpm db:reset` which does both.
//
// Refuses to run unless DATABASE_URL points at this computer, so it can never
// wipe a shared or live database by accident.
import { env } from "@repo/env/server";
import { sql } from "drizzle-orm";

import { db } from "./index";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]", "postgres", "db"]);

async function main() {
  const { hostname } = new URL(env.DATABASE_URL);
  if (!LOCAL_HOSTS.has(hostname)) {
    console.error(
      `Refusing to reset "${hostname}": db:reset only works on a local database.`,
    );
    process.exit(1);
  }

  const tables = await db.execute<{ tablename: string }>(
    sql`select tablename from pg_tables where schemaname = 'public' and tablename not like '\_\_drizzle%'`,
  );
  const names = tables.map((row) => `"${row.tablename}"`);
  if (names.length === 0) {
    console.log("No tables found. Run `pnpm db:migrate` first.");
    process.exit(0);
  }

  await db.execute(
    sql.raw(`truncate table ${names.join(", ")} restart identity cascade`),
  );
  console.log(`Emptied ${names.length} tables on ${hostname}.`);
  process.exit(0);
}

await main();
