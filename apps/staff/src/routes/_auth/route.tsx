import { createFileRoute, redirect } from "@tanstack/react-router";
import { isStaffAuthenticated } from "@/lib/staff-auth";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_auth")({
  beforeLoad: () => {
    if (isStaffAuthenticated()) {
      throw redirect({ to: "/" });
    }
  },
});
