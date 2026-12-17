import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";
import StaffHeader from "@/components/staff/header";
import { IdleSessionGuard } from "@/components/staff/idle-session-guard";
import NotificationDrawer from "@/components/staff/notification-drawer";
import StaffSidebar from "@/components/staff/sidebar";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_panel")({
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession();
    if (session.data?.user.role !== "staff") {
      throw redirect({
        to: "/login",
        search: { redirect: location.pathname },
      });
    }
  },
  component: StaffLayout,
});

function StaffLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900">
      <StaffSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <StaffHeader
          setSidebarOpen={setSidebarOpen}
          onOpenNotifications={() => {
            setNotificationsOpen(true);
          }}
        />
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="mx-auto w-full max-w-400">
            <Outlet />
          </div>
        </main>
      </div>
      <NotificationDrawer
        open={notificationsOpen}
        onClose={() => {
          setNotificationsOpen(false);
        }}
      />
      <IdleSessionGuard />
    </div>
  );
}
