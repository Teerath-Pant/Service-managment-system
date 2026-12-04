import { env } from "@repo/env/server";
import { drizzle } from "drizzle-orm/postgres-js";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { relations } from "./relations";

type DBRelations = typeof relations;
type DbClient = PostgresJsDatabase<DBRelations>;

function createDB(): DbClient {
  // Columns are `timestamp without time zone` and Drizzle reads them as UTC,
  // so the session must be UTC or defaultNow() stores server-local wall time.
  const client = postgres(env.DATABASE_URL, {
    connection: { timezone: "UTC" },
  });

  return drizzle({ client, relations });
}

const db = createDB();

export { db, createDB, type DbClient };
