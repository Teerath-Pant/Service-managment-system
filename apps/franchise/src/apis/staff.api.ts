import type { ListFranchiseStaffInput } from "@repo/schemas/franchise-staff";
import { rpc } from "@shared/lib/rpc";

export const franchiseStaffQueries = {
  list: (input: ListFranchiseStaffInput) =>
    rpc.franchises.staff.list.queryOptions({ input }),
};

export const franchiseStaffMutations = {
  create: () =>
    rpc.franchises.staff.create.mutationOptions({
      meta: { successMessage: "Staff member created with login access" },
    }),
  update: () =>
    rpc.franchises.staff.update.mutationOptions({
      meta: { successMessage: "Staff member updated" },
    }),
  remove: () =>
    rpc.franchises.staff.delete.mutationOptions({
      meta: { successMessage: "Staff member removed" },
    }),
};
