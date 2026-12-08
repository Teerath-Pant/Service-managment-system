import AdminHeader from "@/components/admin/header";
import AdminSidebar from "@/components/admin/sidebar";
import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, Outlet, redirect} from "@tanstack/react-router";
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
  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-auto p-6 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
