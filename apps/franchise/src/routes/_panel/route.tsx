import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { FranchiseHeader } from "@/components/layout/franchise-header";
import { FranchiseSidebar } from "@/components/layout/franchise-sidebar";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_panel")({
  beforeLoad: async ({ location }) => {
    const session = await authClient.getSession();
    if (session.data?.user.role !== "franchise") {
      throw redirect({
        to: "/login",
        search: { redirect: location.pathname },
      });
    }
  },
  component: FranchisePanelLayout,
});

function FranchisePanelLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900">
      <FranchiseSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <FranchiseHeader setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="mx-auto w-full max-w-400">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
