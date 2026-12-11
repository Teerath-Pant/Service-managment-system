import ProviderHeader from "@/components/partner/header";
import ProviderSidebar from "@/components/partner/sidebar";
import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_panel")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data?.user.role !== "partner") {
      throw redirect({ to: "/login" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900">
      <ProviderSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <ProviderHeader setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="mx-auto w-full max-w-400">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
