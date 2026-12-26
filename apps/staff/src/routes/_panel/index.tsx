import { StaffPermission } from "@repo/shared/enums";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BarChart3,
  Briefcase,
  CalendarDays,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Users,
} from "lucide-react";
import { StaffDashboardStats } from "@/components/staff/dashboard/staff-dashboard-stats";
import { StaffPersonalSummary } from "@/components/staff/dashboard/staff-personal-summary";
import { StaffRecentBookings } from "@/components/staff/dashboard/staff-recent-bookings";
import { StaffRecentSupport } from "@/components/staff/dashboard/staff-recent-support";
import { PageHeader } from "@/components/staff/shared/page-header";
import { useStaffContext } from "@/hooks/use-staff-context";

export const Route = createFileRoute("/_panel/")({
  component: StaffDashboardIndex,
});

function StaffDashboardIndex() {
  const { staff, hasPermission } = useStaffContext();

  const canBookings = hasPermission(StaffPermission.manage_bookings);
  const canPartners = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );
  const canCustomers = hasPermission(StaffPermission.manage_customers);
  const canSupport = hasPermission(StaffPermission.manage_support);
  const canServices = hasPermission(StaffPermission.manage_franchise_services);
  const canReports = hasPermission(StaffPermission.view_reports);

  return (
    <div className="space-y-7">
      <PageHeader
        icon={LayoutDashboard}
        title={
          staff
            ? `${staff.franchiseName} — Staff Desk`
            : "Staff Operations Overview"
        }
        description={
          staff
            ? `Signed in as ${staff.fullName}${staff.designation !== null && staff.designation !== "" ? ` (${staff.designation})` : ""} · ${staff.franchiseCity}, ${staff.franchiseState}`
            : "Handle franchise bookings, partners, customers, support tickets, services, banners, and coupons."
        }
        actions={
          <>
            {canPartners && (
              <Link
                to="/partners"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <Briefcase className="h-3.5 w-3.5 text-slate-500" />
                <span>Partners</span>
              </Link>
            )}
            {canCustomers && (
              <Link
                to="/customers"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <Users className="h-3.5 w-3.5 text-slate-500" />
                <span>Customers</span>
              </Link>
            )}
            {canSupport && (
              <Link
                to="/support"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <LifeBuoy className="h-3.5 w-3.5 text-slate-500" />
                <span>Support</span>
              </Link>
            )}
            {canServices && (
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <Layers className="h-3.5 w-3.5 text-slate-500" />
                <span>Services</span>
              </Link>
            )}
            {canReports && (
              <Link
                to="/reports"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <BarChart3 className="h-3.5 w-3.5 text-slate-500" />
                <span>Reports</span>
              </Link>
            )}
            {canBookings && (
              <Link
                to="/bookings"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2B49F8] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#1E37D4]"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Manage Bookings</span>
              </Link>
            )}
          </>
        }
      />

      <StaffPersonalSummary />

      <StaffDashboardStats />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <StaffRecentBookings />
        <StaffRecentSupport />
      </div>
    </div>
  );
}
