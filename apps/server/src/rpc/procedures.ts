import { ORPCError } from "@orpc/server";
import { hasRole } from "@repo/auth";
import { Role } from "@repo/shared/enums";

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

export const partnerProcedure = requireRole(Role.partner);

export const adminProcedure = requireRole(Role.admin);
