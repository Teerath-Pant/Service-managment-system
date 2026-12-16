import { TicketStatus } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import type { LinkProps } from "@tanstack/react-router";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Layers,
  LifeBuoy,
  Megaphone,
  Shapes,
  Ticket,
} from "lucide-react";
import { StatCard } from "@/components/staff/shared/stat-card";
import type { StatCardTone } from "@/components/staff/shared/stat-card";

export function StaffDashboardStats() {
  const statsQuery = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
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

  const openSupportQuery = useQuery(
    rpc.support.listAll.queryOptions({
      input: { page: 1, pageSize: 1, status: TicketStatus.open },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const bannersQuery = useQuery(
    rpc.banners.list.queryOptions({ input: undefined }),
  );
  const couponsQuery = useQuery(
    rpc.coupons.list.queryOptions({
      input: { page: 1, pageSize: 1 },
    }),
  );

  const stats: {
    label: string;
    value: string | number | undefined;
    badge: string;
    icon: typeof Clock;
    tone: StatCardTone;
    featured?: boolean;
    to: LinkProps["to"];
    search?: Record<string, string | undefined>;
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
    },
    {
      label: "Active Bookings",
      value: statsQuery.data?.activeBookings,
      badge: "Ongoing",
      icon: CalendarClock,
      tone: "amber",
      to: "/bookings",
      search: { status: "all" },
    },
    {
      label: "Completed Bookings",
      value: statsQuery.data?.completedBookings,
      badge: "Fulfilled",
      icon: CheckCircle2,
      tone: "emerald",
      to: "/bookings",
      search: { status: "completed" },
    },
    {
      label: "Open Support Tickets",
      value: openSupportQuery.data?.total,
      badge: "Helpdesk",
      icon: LifeBuoy,
      tone: "rose",
      to: "/support",
    },
    {
      label: "Service Categories",
      value: categoriesQuery.data?.total,
      badge: "Taxonomy",
      icon: Shapes,
      tone: "slate",
      to: "/categories",
    },
    {
      label: "Total Services",
      value: servicesQuery.data?.total,
      badge: "Catalog",
      icon: Layers,
      tone: "blue",
      to: "/services",
    },
    {
      label: "Banners",
      value: bannersQuery.data?.length,
      badge: "Showcase",
      icon: Megaphone,
      tone: "indigo",
      to: "/banners",
    },
    {
      label: "Promo Coupons",
      value: couponsQuery.data?.total,
      badge: "Campaigns",
      icon: Ticket,
      tone: "orange",
      to: "/coupons",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-4">
      {stats.map((stat) => (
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
