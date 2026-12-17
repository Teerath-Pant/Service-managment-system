import { ORPCError } from "@orpc/server";
import { hasRole } from "@repo/auth";
import { db } from "@repo/db";
import { franchises, franchiseMembers } from "@repo/db/schema";
import { FranchiseStatus, Role } from "@repo/shared/enums";
import type { StaffPermission } from "@repo/shared/enums";
import { eq } from "drizzle-orm";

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

const requireActiveFranchiseRole = (role: Role) =>
  protectedProcedure.use(async ({ context, next }) => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    if (!hasRole(context.user.role as Role, [role])) {
      throw new ORPCError("FORBIDDEN");
    }
    await resolveOperatorFranchiseId(context.user.id, context.user.role, []);
    // oxlint-disable-next-line node/callback-return
    return await next();
  });

export const franchiseProcedure: typeof protectedProcedure =
  requireActiveFranchiseRole(Role.franchise);

export const staffProcedure: typeof protectedProcedure =
  requireActiveFranchiseRole(Role.staff);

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

const recordAuditIfWrite = async (
  actorId: string,
  franchiseId: string | undefined,
  path: readonly string[],
  input: unknown,
  output: unknown
) => {
  const name = path.at(-1) ?? "";
  if (isRead(name)) {
    return;
  }
  await AuditService.record({
    actorId,
    franchiseId: franchiseId ?? null,
    action: name,
    entityType: path.slice(0, -1).join("."),
    entityId: uuidOf(input) ?? uuidOf(output),
    metadata:
      typeof input === "object" && input !== null
        ? Object.fromEntries(Object.entries(input))
        : null,
  });
};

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
    void recordAuditIfWrite(
      context.user.id,
      undefined,
      path,
      input,
      result.output
    );
    return result;
  }
);

export const adminProcedure = adminOnly;

export async function resolveOperatorFranchiseId(
  userId: string,
  role: string,
  requiredPermissions: readonly StaffPermission[]
): Promise<string | undefined> {
  if (role === Role.admin) {
    return undefined;
  }

  if (role !== Role.franchise && role !== Role.staff) {
    throw new ORPCError("FORBIDDEN");
  }

  const [member] = await db
    .select({
      franchiseId: franchiseMembers.franchiseId,
      isActive: franchiseMembers.isActive,
      permissions: franchiseMembers.permissions,
      franchiseStatus: franchises.status,
    })
    .from(franchiseMembers)
    .innerJoin(franchises, eq(franchises.id, franchiseMembers.franchiseId))
    .where(eq(franchiseMembers.userId, userId))
    .limit(1);

  if (!member || !member.isActive) {
    throw new ORPCError("FORBIDDEN", {
      message: "Your franchise member account is inactive or missing.",
    });
  }

  if (member.franchiseStatus !== FranchiseStatus.active) {
    throw new ORPCError("FORBIDDEN", {
      message: "Your franchise is currently suspended or inactive.",
    });
  }

  if (
    role === Role.staff &&
    requiredPermissions.length > 0 &&
    !requiredPermissions.some((perm) => member.permissions.includes(perm))
  ) {
    throw new ORPCError("FORBIDDEN", {
      message: "You do not have permission for this action.",
    });
  }

  return member.franchiseId;
}

/**
 * Allows Super Admin (unscoped), Franchise Owner (franchise-scoped), and
 * Staff with any of `requiredPermissions` (franchise-scoped).
 */
export const operatorProcedure = (
  ...requiredPermissions: StaffPermission[]
) => {
  const proc = protectedProcedure.use(
    async ({ context, next, path }, input) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        requiredPermissions
      );
      // oxlint-disable-next-line node/callback-return
      const result = await next();
      void recordAuditIfWrite(
        context.user.id,
        franchiseId,
        path,
        input,
        result.output
      );
      return result;
    }
  );
  return proc;
};

/**
 * Catalog (categories, sub-categories, packages and their features / addons):
 * admin and the franchise owner only. Staff run banners and coupons, not the
 * catalog. Write scope (global vs own) comes from writeScopeOf.
 */
const ownerCatalogProcedure = () => {
  const proc = protectedProcedure.use(async ({ context, next, path }, input) => {
    if (context.user.role === Role.staff) {
      throw new ORPCError("FORBIDDEN", {
        message: "Staff cannot manage the catalog.",
      });
    }
    const franchiseId = await resolveOperatorFranchiseId(
      context.user.id,
      context.user.role,
      []
    );
    // oxlint-disable-next-line node/callback-return
    const result = await next();
    void recordAuditIfWrite(
      context.user.id,
      franchiseId,
      path,
      input,
      result.output
    );
    return result;
  });
  return proc;
};

export const catalogProcedure: typeof protectedProcedure = ownerCatalogProcedure();
