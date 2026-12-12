import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
import { DashboardMobileNav } from "@/components/user/dashboard-nav";

export const Route = createFileRoute("/_user/_dashboard")({
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession();
    if (!session.data) {
      // oxlint-disable-next-line typescript/only-throw-error
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
    return { session: session.data };
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  return (
    <>
      <Outlet />
      <DashboardMobileNav />
    </>
  );
}
