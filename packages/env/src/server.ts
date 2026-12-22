import "dotenv/config";
import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

const origins = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin !== "")
  )
  .pipe(z.array(z.url()).min(1));

export const env = createEnv({
  server: {
    DATABASE_URL: z.string(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    // Customer app, partner app, admin app (exact origins, no trailing slash).
    // Each takes a comma-separated list, e.g. "http://localhost:3001,http://192.168.1.12:3001".
    CORS_ORIGIN: origins,
    CORS_ORIGIN_PARTNER: origins.optional(),
    CORS_ORIGIN_ADMIN: origins.optional(),
    CORS_ORIGIN_FRANCHISE: origins.optional(),
    CORS_ORIGIN_STAFF: origins.optional(),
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
    // Redis for the short-lived cache (e.g. redis://localhost:6379). Khaali ho to
    // cache server ki memory mein chalta hai, Redis band ho to bina cache ke DB se.
    REDIS_URL: z.string().optional(),
    // Partner ko itne minute mein assignment accept/reject karna hai, warna expire.
    ASSIGNMENT_EXPIRY_MINUTES: z.coerce.number().int().min(1).default(30),
    // Job start code: the customer gets a code when the partner marks "I've arrived", and the
    // partner must enter it to start the job. Off by default: the mobile apps do not ask for the
    // code yet, so turning it on stops them from starting jobs. See DEPLOY.md, "Job start code".
    START_OTP_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    // Until an SMS service is connected: when set (exactly 6 digits, e.g. 123456), this is the
    // start code for every booking, instead of a random one. Leave it empty once the real
    // service sends the codes: anyone who knows this value could start a job without the customer.
    START_OTP_DUMMY: z
      .string()
      .regex(/^\d{6}$/, "START_OTP_DUMMY must be exactly 6 digits")
      .optional(),
  },
  runtimeEnv: process.env,
  skipValidation: Boolean(process.env.SKIP_ENV_VALIDATION),
  emptyStringAsUndefined: true,
});
