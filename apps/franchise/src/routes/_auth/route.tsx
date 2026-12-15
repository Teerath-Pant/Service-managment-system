import { createFileRoute, redirect } from "@tanstack/react-router";
import { isFranchiseAuthenticated } from "@/lib/franchise-auth";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_auth")({
  beforeLoad: () => {
    if (isFranchiseAuthenticated()) {
      throw redirect({ to: "/" });
    }
  },
});
