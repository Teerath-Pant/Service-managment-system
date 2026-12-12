import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_user/dashboard")({
  beforeLoad: () => {
    // oxlint-disable-next-line typescript/only-throw-error
    throw redirect({ to: "/booking" });
  },
});
