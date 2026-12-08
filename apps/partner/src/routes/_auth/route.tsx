import { createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_auth")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data?.user.role === "partner") {
      throw redirect({ to: "/" });
    }
  },
});
