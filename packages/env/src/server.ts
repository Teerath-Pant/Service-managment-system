import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    // Customer app, partner app, admin app (exact origins, no trailing slash).
    CORS_ORIGIN: z.url(),
    CORS_ORIGIN_PARTNER: z.url().optional(),
    CORS_ORIGIN_ADMIN: z.url().optional(),
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    GARAGE_ENDPOINT: z.url(),
    GARAGE_ACCESS_KEY: z.string(),
    GARAGE_SECRET_KEY: z.string(),
    GARAGE_PUBLIC_BUCKET: z.string(),
    GARAGE_PRIVATE_BUCKET: z.string(),
    GARAGE_CDN_URL: z.url(),
    // Email (Brevo). Khaali ho to email skip hota hai, in-app notification chalti rehti hai.
    BREVO_API_KEY: z.string().optional(),
    MAIL_FROM_EMAIL: z.email().optional(),
    MAIL_FROM_NAME: z.string().default("Field Service"),
    // Partner ko itne minute mein assignment accept/reject karna hai, warna expire.
    ASSIGNMENT_EXPIRY_MINUTES: z.coerce.number().int().min(1).default(30),
  },
  runtimeEnv: process.env,
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
