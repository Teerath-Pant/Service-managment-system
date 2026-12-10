import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, CalendarDays, LayoutDashboard, Wallet } from "lucide-react";
import { DashboardCharts } from "@/components/admin/dashboard/dashboard-charts";
import { DashboardStats } from "@/components/admin/dashboard/dashboard-stats";
import { RecentBookings } from "@/components/admin/dashboard/recent-bookings";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/")({
  component: AdminDashboardIndex,
});

function AdminDashboardIndex() {
  return (
    <div className="space-y-7">
      <PageHeader
        icon={LayoutDashboard}
        title="Dashboard Overview"
        description="Real-time platform metrics across bookings, catalog services, partners, and revenue."
        actions={
          <>
            <Link
              to="/providers"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Briefcase className="h-3.5 w-3.5 text-slate-500" />
              <span>Partners</span>
            </Link>
            <Link
              to="/wallet"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Wallet className="h-3.5 w-3.5 text-slate-500" />
              <span>Wallet</span>
            </Link>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#e67e00]"
            >
              <CalendarDays className="h-3.5 w-3.5" />
              <span>Manage Bookings</span>
            </Link>
          </>
        }
      />

      <DashboardStats />

      <DashboardCharts />

      <RecentBookings />
    </div>
  );
}
