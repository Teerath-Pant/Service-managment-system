import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, redirect } from "@tanstack/react-router";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_auth")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data?.user.role === "franchise") {
      throw redirect({ to: "/" });
    }
  },
});
