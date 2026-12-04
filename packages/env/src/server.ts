import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    CORS_ORIGIN: z.url(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    GARAGE_ENDPOINT: z.url(),
    GARAGE_ACCESS_KEY: z.string(),
    GARAGE_SECRET_KEY: z.string(),
    GARAGE_PUBLIC_BUCKET: z.string(),
    GARAGE_PRIVATE_BUCKET: z.string(),
    GARAGE_CDN_URL: z.url(),
  },
  runtimeEnv: process.env,
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
