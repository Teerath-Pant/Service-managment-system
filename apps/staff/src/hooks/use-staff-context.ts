import type { StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";

export function useStaffContext() {
  const query = useQuery(rpc.franchises.staffMe.queryOptions());
  const staff = query.data;
  const permissions = staff?.permissions ?? [];

  const hasPermission = (...required: StaffPermission[]) => {
    if (required.length === 0) {
      return true;
    }
    return required.some((perm) => permissions.includes(perm));
  };

  return {
    staff,
    isLoading: query.isLoading,
    permissions,
    hasPermission,
  };
}
