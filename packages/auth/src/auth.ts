import { AsyncLocalStorage } from "node:async_hooks";

import { expo } from "@better-auth/expo";
import { createDB } from "@repo/db";
import * as schema from "@repo/db/schema";
import { customerProfiles } from "@repo/db/schema";
import { env } from "@repo/env/server";
import { Role } from "@repo/shared/enums";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { escapeHtml, sendEmail } from "./mailer";

// Partner registration runs signUpEmail inside this context so the user-create
// hook knows not to give the account a customer profile / customer welcome.
export const signupContext = new AsyncLocalStorage<{ kind: "partner" }>();

export function createAuth() {
  const db = createDB();

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema,
      usePlural: true,
    }),
    user: {
      additionalFields: {
        phone: {
          type: "string",
          required: false,
          input: true,
        },
        role: {
          type: "string",
          required: true,
          defaultValue: Role.customer,
          input: false,
        },
        isActive: {
          type: "boolean",
          required: true,
          defaultValue: true,
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            // A partner account never gets a customer profile: the two
            // identities stay separate.
            if (signupContext.getStore()?.kind === "partner") {
              void sendEmail({
                to: user.email,
                subject: "Welcome to Field Service — partner account",
                html: `<div style="font-family:sans-serif;max-width:520px"><h2>Welcome, ${escapeHtml(user.name)}!</h2><p>Your partner account is created. Upload your KYC documents and set your service area from your profile so we can approve you.</p></div>`,
              });
              return;
            }

            await db.insert(customerProfiles).values({ userId: user.id });

            // Not awaited: signup must not wait on, or fail because of, email.
            void sendEmail({
              to: user.email,
              subject: "Welcome to Field Service",
              html: `<div style="font-family:sans-serif;max-width:520px"><h2>Welcome, ${escapeHtml(user.name)}!</h2><p>Your account is ready. You can now book trusted home services in a few clicks.</p></div>`,
            });
          },
        },
      },
    },
    // "homeease://" is the mobile app's scheme (apps/app/app.json).
    trustedOrigins: [env.CORS_ORIGIN, "homeease://"],
    emailAndPassword: {
      enabled: true,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      // Not awaited (better-auth's advice): response time must not reveal
      // whether the email exists.
      sendResetPassword: ({ user, url }) => {
        void sendEmail({
          to: user.email,
          subject: "Reset your password",
          html: `<div style="font-family:sans-serif;max-width:520px"><h2>Reset your password</h2><p>Click the button below to choose a new password. This link expires in 1 hour.</p><p><a href="${escapeHtml(url)}" style="background:#2563eb;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none">Reset password</a></p><p>If you did not request this, you can ignore this email.</p></div>`,
        });
        return Promise.resolve();
      },
    },
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
        httpOnly: true,
      },
      database: {
        generateId: false,
      },
    },
    // Lets the Expo app keep its session cookie in SecureStore.
    plugins: [expo()],
  });
}

export const auth = createAuth();
