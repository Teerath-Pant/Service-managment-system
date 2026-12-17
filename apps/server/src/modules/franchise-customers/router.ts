import { ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import { operatorProcedure, resolveOperatorFranchiseId } from "@/rpc/procedures";

import { FranchiseCustomerService } from "./service";

const PERMS = [StaffPermission.manage_customers];
const ops = operatorProcedure(...PERMS);

const franchiseOf = async (user: { id: string; role?: string | null }) => {
  const franchiseId = await resolveOperatorFranchiseId(user.id, user.role ?? "", PERMS);
  if (franchiseId === undefined) {
    throw new ORPCError("FORBIDDEN", { message: "Only a franchise team member can see its customers" });
  }
  return franchiseId;
};

export const franchiseCustomersRouter = o.franchiseCustomers.router({
  list: ops.franchiseCustomers.list.handler(
    async ({ input, context }) => await FranchiseCustomerService.list(await franchiseOf(context.user), input)
  ),
  details: ops.franchiseCustomers.details.handler(
    async ({ input, context }) => await FranchiseCustomerService.details(await franchiseOf(context.user), input.id)
  ),
});
