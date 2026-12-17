import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  IndianRupee,
  Layers,
  Shapes,
  Users,
} from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { formatCurrency } from "@/components/admin/booking/booking-format";
import type { LinkProps } from "@tanstack/react-router";
import { StatCard } from "@/components/admin/shared/stat-card";
import type { StatCardTone } from "@/components/admin/shared/stat-card";

export function DashboardStats() {
  const { data, isError, error } = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );

  const servicesQuery = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 1 },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const categoriesQuery = useQuery(
    rpc.services.categories.list.queryOptions({
      input: { page: 1, pageSize: 1 },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const stats: {
    label: string;
    value: string | number | undefined;
    note: string;
    badge: string;
    icon: typeof Users;
    tone: StatCardTone;
    featured?: boolean;
    to: LinkProps["to"];
    search?: Record<string, string | undefined>;
  }[] = [
    {
      label: "Total Revenue",
      value: data && formatCurrency(data.totalRevenue),
      note: "Gross value from completed jobs",
      badge: "Completed",
      icon: IndianRupee,
      tone: "orange",
      featured: true,
      to: "/wallet",
    },
    {
      label: "Pending Requests",
      value: data?.pendingBookings,
      note: "Awaiting partner assignment",
      badge:
        data && data.pendingBookings > 0 ? "Action Needed" : "All Clear",
      icon: Clock,
      tone: "amber",
      to: "/bookings",
      search: { status: "pending" },
    },
    {
      label: "Active Bookings",
      value: data?.activeBookings,
      note: "Assigned, accepted & in-progress",
      badge: "Ongoing",
      icon: CalendarClock,
      tone: "orange",
      to: "/bookings",
      search: { status: "all" },
    },
    {
      label: "Completed Bookings",
      value: data?.completedBookings,
      note: "Successfully fulfilled orders",
      badge: "Fulfilled",
      icon: CheckCircle2,
      tone: "emerald",
      to: "/bookings",
      search: { status: "completed" },
    },
    {
      label: "Total Services",
      value: servicesQuery.data?.total,
      note: "Service packages added in catalog",
      badge: "Catalog",
      icon: Layers,
      tone: "rose",
      to: "/services",
    },
    {
      label: "Service Categories",
      value: categoriesQuery.data?.total,
      note: "Top-level service categories",
      badge: "Taxonomy",
      icon: Shapes,
      tone: "slate",
      to: "/categories",
    },
    {
      label: "Total Customers",
      value: data?.totalCustomers,
      note: "Registered customer accounts",
      badge: "Users",
      icon: Users,
      tone: "blue",
      to: "/customers",
    },
    {
      label: "Approved Partners",
      value: data?.totalApprovedPartners,
      note: "Verified service professionals",
      badge: "Verified",
      icon: Briefcase,
      tone: "indigo",
      to: "/providers",
    },
  ];

  return (
    <div className="space-y-2">
      {isError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error.message}
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 sm:gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value ?? "…"}
            note={stat.note}
            badge={stat.badge}
            icon={stat.icon}
            tone={stat.tone}
            featured={stat.featured}
            to={stat.to}
            search={stat.search}
          />
        ))}
      </div>
    </div>
  );
}
