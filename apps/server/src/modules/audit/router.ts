import { ORPCError } from "@orpc/server";
import { Role } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  operatorProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { AuditService } from "./service";

export const auditRouter = o.audit.router({
  list: operatorProcedure().audit.list.handler(async ({ input, context }) => {
    if (context.user.role === Role.staff) {
      throw new ORPCError("FORBIDDEN", {
        message: "Audit logs are restricted to franchise owners and admins.",
      });
    }
    const scopedFranchiseId = await resolveOperatorFranchiseId(
      context.user.id,
      context.user.role,
      []
    );
    return await AuditService.list({
      ...input,
      franchiseId: scopedFranchiseId ?? input.franchiseId,
    });
  }),
});
