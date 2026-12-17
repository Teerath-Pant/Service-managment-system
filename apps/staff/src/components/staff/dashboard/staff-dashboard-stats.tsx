import { FranchiseServiceStatus, StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import type { LinkProps } from "@tanstack/react-router";
import {
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  LifeBuoy,
  Megaphone,
  Ticket,
  Users,
} from "lucide-react";
import { StatCard } from "@/components/staff/shared/stat-card";
import type { StatCardTone } from "@/components/staff/shared/stat-card";
import { useStaffContext } from "@/hooks/use-staff-context";

export function StaffDashboardStats() {
  const { hasPermission } = useStaffContext();
  const canBookings = hasPermission(StaffPermission.manage_bookings);
  const canPartners = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );
  const canCustomers = hasPermission(StaffPermission.manage_customers);
  const canSupport = hasPermission(StaffPermission.manage_support);
  const canServices = hasPermission(StaffPermission.manage_franchise_services);
  const canReports = hasPermission(StaffPermission.view_reports);
  const canBanners = hasPermission(StaffPermission.manage_banners);
  const canCoupons = hasPermission(StaffPermission.manage_coupons);

  const statsQuery = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );

  const servicesQuery = useQuery(
    rpc.franchiseServices.list.queryOptions({
      input: {
        page: 1,
        pageSize: 1,
        status: FranchiseServiceStatus.active,
      },
      refetchInterval: pollEvery(30_000),
      enabled: canServices,
    }),
  );

  const reportsSummaryQuery = useQuery(
    rpc.franchiseWallet.summary.queryOptions({
      refetchInterval: pollEvery(30_000),
      enabled: canReports,
    }),
  );

  const openSupportQuery = useQuery(
    rpc.support.listAll.queryOptions({
      input: { page: 1, pageSize: 1 },
      refetchInterval: pollEvery(30_000),
      enabled: canSupport,
    }),
  );

  const bannersQuery = useQuery(
    rpc.banners.list.queryOptions({
      input: undefined,
      enabled: canBanners,
    }),
  );
  const couponsQuery = useQuery(
    rpc.coupons.list.queryOptions({
      input: { page: 1, pageSize: 1 },
      enabled: canCoupons,
    }),
  );

  const stats: {
    label: string;
    value: string | number | undefined;
    badge: string;
    icon: typeof Clock;
    tone: StatCardTone;
    featured?: boolean;
    to?: LinkProps["to"];
    search?: Record<string, string | undefined>;
    visible: boolean;
  }[] = [
    {
      label: "Pending Bookings",
      value: statsQuery.data?.pendingBookings,
      badge:
        statsQuery.data && statsQuery.data.pendingBookings > 0
          ? "Action Needed"
          : "Awaiting Dispatch",
      icon: Clock,
      tone: "orange",
      featured: true,
      to: "/bookings",
      search: { status: "pending" },
      visible: canBookings,
    },
    {
      label: "Active Bookings",
      value: statsQuery.data?.activeBookings,
      badge: "Ongoing",
      icon: CalendarClock,
      tone: "amber",
      to: "/bookings",
      search: { status: "all" },
      visible: canBookings,
    },
    {
      label: "Completed Bookings",
      value: statsQuery.data?.completedBookings,
      badge: "Fulfilled",
      icon: CheckCircle2,
      tone: "emerald",
      to: "/bookings",
      search: { status: "completed" },
      visible: canBookings,
    },
    {
      label: "Approved Partners",
      value: statsQuery.data?.totalApprovedPartners,
      badge: "Franchise Team",
      icon: Briefcase,
      tone: "indigo",
      to: "/partners",
      visible: canPartners,
    },
    {
      label: "Franchise Customers",
      value: statsQuery.data?.totalCustomers,
      badge: "Accounts",
      icon: Users,
      tone: "blue",
      to: "/customers",
      visible: canCustomers,
    },
    {
      label: "Support Tickets",
      value: openSupportQuery.data?.total,
      badge: "Helpdesk",
      icon: LifeBuoy,
      tone: "rose",
      to: "/support",
      visible: canSupport,
    },
    {
      label: "Banners",
      value: bannersQuery.data?.length,
      badge: "Showcase",
      icon: Megaphone,
      tone: "indigo",
      to: "/banners",
      visible: canBanners,
    },
    {
      label: "Promo Coupons",
      value: couponsQuery.data?.total,
      badge: "Campaigns",
      icon: Ticket,
      tone: "orange",
      to: "/coupons",
      visible: canCoupons,
    },
    {
      label: "Active Services",
      value: servicesQuery.data?.total,
      badge: "Offered",
      icon: Layers,
      tone: "emerald",
      to: "/services",
      visible: canServices,
    },
    {
      label: "Gross Revenue",
      value:
        reportsSummaryQuery.data === undefined
          ? undefined
          : `₹${Number(reportsSummaryQuery.data.grossRevenue).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`,
      badge: "Reports",
      icon: BarChart3,
      tone: "amber",
      to: "/reports",
      visible: canReports,
    },
  ];

  const visibleStats = stats.filter((item) => item.visible);

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
      {visibleStats.map((stat) => (
        <StatCard
          key={stat.label}
          label={stat.label}
          value={stat.value ?? "—"}
          badge={stat.badge}
          icon={stat.icon}
          tone={stat.tone}
          featured={stat.featured}
          to={stat.to}
          search={stat.search}
        />
      ))}
    </div>
  );
}
