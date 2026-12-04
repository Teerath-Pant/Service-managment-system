import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";

dotenv.config({
  path: "../../apps/server/.env",
});

const { DATABASE_URL } = process.env;

if (typeof DATABASE_URL !== "string" || DATABASE_URL.trim() === "") {
  throw new TypeError("DATABASE_URL is not defined");
}

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: DATABASE_URL,
  },
});
