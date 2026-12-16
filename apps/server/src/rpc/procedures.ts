import { ORPCError } from "@orpc/server";
import { hasRole } from "@repo/auth";
import { Role } from "@repo/shared/enums";

import { AuditService } from "@/modules/audit/service";

import { o } from ".";

export const publicProcedure = o;

const requireAuth = o.middleware(({ context, next }) => {
  if (context.session === null) {
    throw new ORPCError("UNAUTHORIZED");
  }

  return next({
    context: {
      user: context.session.user,
      session: context.session,
    },
  });
});

export const protectedProcedure = publicProcedure.use(requireAuth);

const requireRole = (role: Role) =>
  protectedProcedure.use(({ context, next }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (!hasRole(context.user.role as Role, [role])) {
      throw new ORPCError("FORBIDDEN");
    }

    return next();
  });

// Same shape as protectedProcedure (a role check adds no context). Spelled out
// because the contract is now too large for the compiler to print the type.
export const partnerProcedure: typeof protectedProcedure = requireRole(
  Role.partner
);

export const franchiseProcedure: typeof protectedProcedure = requireRole(
  Role.franchise
);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const ENTITY_KEYS = [
  "id",
  "bookingId",
  "partnerId",
  "documentId",
  "assignmentId",
  "ticketId",
];

const uuidOf = (obj: unknown): string | null => {
  if (typeof obj !== "object" || obj === null) {
    return null;
  }
  for (const key of ENTITY_KEYS) {
    const v: unknown = Reflect.get(obj, key);
    if (typeof v === "string" && UUID.test(v)) {
      return v;
    }
  }
  return null;
};

// Reads aren't logged, except opening a partner's KYC images.
const isRead = (name: string) =>
  /^(?:get|list)/u.test(name) && name !== "getDocumentImageUrls";

// Admin role check + automatic audit: every successful admin write is
// recorded (who/what/which record). One middleware keeps the type small.
const adminOnly = protectedProcedure.use(
  async ({ context, next, path }, input) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (!hasRole(context.user.role as Role, [Role.admin])) {
      throw new ORPCError("FORBIDDEN");
    }

    // oxlint-disable-next-line node/callback-return
    const result = await next();
    const name = path.at(-1) ?? "";
    if (!isRead(name)) {
      void AuditService.record({
        actorId: context.user.id,
        action: name,
        entityType: path.slice(0, -1).join("."),
        entityId: uuidOf(input) ?? uuidOf(result.output),
        metadata:
          typeof input === "object" && input !== null
            ? Object.fromEntries(Object.entries(input))
            : null,
      });
    }
    return result;
  }
);

// oxlint-disable-next-line typescript/no-unsafe-type-assertion
export const adminProcedure = adminOnly as typeof protectedProcedure;
