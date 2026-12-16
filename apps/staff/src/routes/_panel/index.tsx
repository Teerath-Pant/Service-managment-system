import { createFileRoute, Link } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  LifeBuoy,
  Megaphone,
  Shapes,
  Ticket,
} from "lucide-react";
import { StaffDashboardStats } from "@/components/staff/dashboard/staff-dashboard-stats";
import { StaffRecentBookings } from "@/components/staff/dashboard/staff-recent-bookings";
import { StaffRecentSupport } from "@/components/staff/dashboard/staff-recent-support";
import { PageHeader } from "@/components/staff/shared/page-header";

export const Route = createFileRoute("/_panel/")({
  component: StaffDashboardIndex,
});

function StaffDashboardIndex() {
  return (
    <div className="space-y-7">
      <PageHeader
        icon={LayoutDashboard}
        title="Staff Operations Overview"
        description="Handle customer support, service bookings, categories, packages, promotional banners, and coupons."
        actions={
          <>
            <Link
              to="/support"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <LifeBuoy className="h-3.5 w-3.5 text-slate-500" />
              <span>Support</span>
            </Link>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Shapes className="h-3.5 w-3.5 text-slate-500" />
              <span>Categories</span>
            </Link>
            <Link
              to="/banners"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Megaphone className="h-3.5 w-3.5 text-slate-500" />
              <span>Banners</span>
            </Link>
            <Link
              to="/coupons"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <Ticket className="h-3.5 w-3.5 text-slate-500" />
              <span>Coupons</span>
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

      <StaffDashboardStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <StaffRecentBookings />
        <StaffRecentSupport />
      </div>
    </div>
  );
}
