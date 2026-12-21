import { AsyncLocalStorage } from "node:async_hooks";

import { expo } from "@better-auth/expo";
import { createDB } from "@repo/db";
import * as schema from "@repo/db/schema";
import { customerProfiles } from "@repo/db/schema";
import { env } from "@repo/env/server";
import { Role } from "@repo/shared/enums";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";

import { escapeHtml, sendEmail } from "./mailer";

// Partner/franchise/staff registration runs signUpEmail inside this context so
// the user-create hook skips creating a customer profile / customer welcome.
export const signupContext = new AsyncLocalStorage<{
  kind: "partner" | "franchise" | "staff";
}>();

const db = createDB();

// Origins of the three web apps. Partner/admin are optional so a deployment
// without them still starts.
export const webOrigins = [
  ...env.CORS_ORIGIN,
  ...(env.CORS_ORIGIN_PARTNER ?? []),
  ...(env.CORS_ORIGIN_ADMIN ?? []),
  ...(env.CORS_ORIGIN_FRANCHISE ?? []),
  ...(env.CORS_ORIGIN_STAFF ?? []),
];

type AppScope = {
  // Each web app keeps its own session cookie, so signing in or out of one
  // does not touch the others (cookies are shared by host, not by port).
  cookiePrefix: string;
  // Only this role may create a session through this app.
  role: Role;
};

export function createAuth(scope?: AppScope) {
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
      session: {
        create: {
          before: async (session) => {
            if (scope === undefined) {
              return;
            }
            const account = await db.query.users.findFirst({
              where: { id: session.userId },
              columns: { role: true },
            });
            if (account?.role !== scope.role) {
              throw new APIError("FORBIDDEN", {
                message: `This account cannot sign in here. Please use the ${account?.role ?? "correct"} app.`,
              });
            }
            // Franchise owner / staff: member active ho aur franchise active ho.
            if (account.role === Role.franchise || account.role === Role.staff) {
              const member = await db.query.franchiseMembers.findFirst({
                where: { userId: session.userId, isActive: true },
                with: { franchise: true },
              });
              if (!member || member.franchise?.status !== "active") {
                throw new APIError("FORBIDDEN", {
                  message: "Your franchise account is not active.",
                });
              }
            }
          },
        },
      },
      user: {
        create: {
          after: async (user) => {
            const signupKind = signupContext.getStore()?.kind;

            // Non-customer accounts never get a customer profile: identities stay separate.
            if (signupKind === "partner") {
              void sendEmail({
                to: user.email,
                subject: "Welcome to Field Service — partner account",
                html: `<div style="font-family:sans-serif;max-width:520px"><h2>Welcome, ${escapeHtml(user.name)}!</h2><p>Your partner account is created. Upload your KYC documents and set your service area from your profile so we can approve you.</p></div>`,
              });
              return;
            }

            if (signupKind === "franchise") {
              void sendEmail({
                to: user.email,
                subject: "Welcome to Field Service — Franchise Portal",
                html: `<div style="font-family:sans-serif;max-width:520px"><h2>Welcome, ${escapeHtml(user.name)}!</h2><p>Your franchise owner account is ready. Sign in to the Franchise Portal to manage partners, bookings, and territory operations.</p></div>`,
              });
              return;
            }

            if (signupKind === "staff") {
              void sendEmail({
                to: user.email,
                subject: "Welcome to Field Service — Staff Portal",
                html: `<div style="font-family:sans-serif;max-width:520px"><h2>Welcome, ${escapeHtml(user.name)}!</h2><p>Your staff account has been created. Sign in to the Staff Portal using your credentials.</p></div>`,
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
    // odynow:// (apps/app; homeease:// is for builds installed before the rename) and odynowpartner:// (apps/partner-app) are the Expo apps' schemes; each client sends its own as the origin.
    trustedOrigins: [...webOrigins, "odynow://", "homeease://", "odynowpartner://"],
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
      ...(scope && { cookiePrefix: scope.cookiePrefix }),
      // A Secure cookie is dropped by browsers over plain http on a LAN
      // address. Over http the apps and the server share a host, so Lax works.
      defaultCookieAttributes: {
        sameSite: env.BETTER_AUTH_URL.startsWith("https://") ? "none" : "lax",
        secure: env.BETTER_AUTH_URL.startsWith("https://"),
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

// Unscoped: server-side calls, scripts and clients that send no web origin
// (the mobile app).
export const auth = createAuth();

const scopedAuth = new Map(
  (
    [
      [env.CORS_ORIGIN, "ps-user", Role.customer],
      [env.CORS_ORIGIN_PARTNER, "ps-partner", Role.partner],
      [env.CORS_ORIGIN_ADMIN, "ps-admin", Role.admin],
      [env.CORS_ORIGIN_FRANCHISE, "ps-franchise", Role.franchise],
      [env.CORS_ORIGIN_STAFF, "ps-staff", Role.staff],
    ] as const
  ).flatMap(([origins, cookiePrefix, role]) => {
    const scoped = createAuth({ cookiePrefix, role });
    return (origins ?? []).map((origin) => [origin, scoped] as const);
  })
);

/** The auth instance (and therefore cookie) for the app that sent a request. */
export const authForOrigin = (origin: string | null | undefined) =>
  scopedAuth.get(origin ?? "") ?? auth;

/**
 * The auth instance for a request. Browsers leave out the Origin header on
 * same-origin GET requests (e.g. /api/auth/get-session when the app and the
 * API share a domain behind nginx), so fall back to the host the request was
 * made to. Without this, sign-in sets the scoped cookie but get-session looks
 * for the unscoped one and the user never appears signed in.
 */
export const authForRequest = (headers: Headers) => {
  // The Expo apps send no Origin, only `expo-origin`. Without it the host below
  // would hand them the scoped auth of the web app served on the same domain.
  const origin = headers.get("origin") ?? headers.get("expo-origin");
  if (origin) {
    return authForOrigin(origin);
  }
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  if (!host) {
    return auth;
  }
  const proto = (headers.get("x-forwarded-proto") ?? "http").split(",")[0]?.trim();
  return authForOrigin(`${proto}://${host}`);
};
