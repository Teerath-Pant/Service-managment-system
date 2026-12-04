import { env } from "@repo/env/server";
import { drizzle } from "drizzle-orm/postgres-js";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { relations } from "./relations";

type DBRelations = typeof relations;
type DbClient = PostgresJsDatabase<DBRelations>;

function createDB(): DbClient {
  const client = postgres(env.DATABASE_URL);

  return drizzle({ client, relations });
}

const db = createDB();

export { db, createDB, type DbClient };
