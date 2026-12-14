import AdminHeader from "@/components/admin/header";
import NotificationDrawer from "@/components/admin/notification-drawer";
import AdminSidebar from "@/components/admin/sidebar";
import { authClient } from "@shared/lib/auth-client";
import RealtimeConnection from "@shared/components/realtime-connection";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_panel")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data?.user.role !== "admin") {
      throw redirect({ to: "/login" });
    }
  },
  component: AdminLayout,
});

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <AdminHeader
          setSidebarOpen={setSidebarOpen}
          onOpenNotifications={() => {
            setNotificationsOpen(true);
          }}
        />
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="mx-auto w-full max-w-400">
            <Outlet />
            <RealtimeConnection />
          </div>
        </main>
      </div>
      <NotificationDrawer
        open={notificationsOpen}
        onClose={() => {
          setNotificationsOpen(false);
        }}
      />
    </div>
  );
}
