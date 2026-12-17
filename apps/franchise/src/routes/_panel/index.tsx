import { createFileRoute, Link } from "@tanstack/react-router";
import { Briefcase, CalendarDays, LayoutDashboard, Wallet } from "lucide-react";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { PageHeader } from "@/components/shared/page-header";

export const Route = createFileRoute("/_panel/")({
  component: FranchiseDashboardPage,
});

function FranchiseDashboardPage() {
  return (
    <div className="space-y-7">
      <PageHeader
        icon={LayoutDashboard}
        title="Franchise Dashboard"
        description="Territory performance across bookings, partners, services, and franchise commission."
        actions={
          <>
            <Link
              to="/partners"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Briefcase className="h-3.5 w-3.5 text-slate-500" />
              <span>Partners</span>
            </Link>
            <Link
              to="/earnings"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Wallet className="h-3.5 w-3.5 text-slate-500" />
              <span>Earnings</span>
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

      <DashboardOverview />
    </div>
  );
}
