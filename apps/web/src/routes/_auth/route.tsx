import { createFileRoute, redirect } from "@tanstack/react-router";

import { authClient } from "@/lib/auth-client";
/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_auth")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data) {
      if (session.data.user.role === "admin") {
        throw redirect({ to: "/admin" });
      }
      if (session.data.user.role === "partner") {
        throw redirect({ to: "/partner" });
      }
      // oxlint-disable-next-line typescript/only-throw-error
      throw redirect({
        to: "/",
      });
    }
  },
});
