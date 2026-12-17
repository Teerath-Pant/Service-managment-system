import type { StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { signOutStaff } from "@/lib/staff-auth";

export function useStaffContext() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const signedOutRef = useRef(false);

  const query = useQuery(
    rpc.franchises.staffMe.queryOptions({
      // Auto-refresh so permission changes by Franchise Owner update menus without re-login.
      refetchInterval: pollEvery(15_000),
      refetchOnWindowFocus: true,
      staleTime: 5000,
      retry: false,
    }),
  );

  useEffect(() => {
    if (!query.isError || signedOutRef.current) {
      return;
    }
    const msg = query.error instanceof Error ? query.error.message : "";
    const isDeactivated =
      msg.includes("deactivated") ||
      msg.includes("suspended") ||
      msg.includes("inactive");
    if (!isDeactivated) {
      return;
    }
    signedOutRef.current = true;
    void (async () => {
      try {
        await signOutStaff();
      } finally {
        queryClient.clear();
        toast.error(msg || "Your staff access has been disabled.");
        void navigate({ to: "/login", search: {} });
      }
    })();
  }, [query.isError, query.error, queryClient, navigate]);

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
