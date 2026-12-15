import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  BarChart3,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Coins,
  IndianRupee,
  Layers,
  Percent,
  PieChart,
  TrendingUp,
} from "lucide-react";
import { franchiseDashboardQueries } from "@/apis/dashboard.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { BookingStatusBadge } from "@/components/shared/status-badges";

function formatStatCount(value: number | undefined): string {
  return value === undefined ? "—" : value.toLocaleString("en-IN");
}

function formatCurrencyStat(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return value;
  }
  return `₹${numeric.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function DashboardOverview() {
  const { data, isLoading } = useQuery(franchiseDashboardQueries.overview());
  const stats = data?.stats;
  const revenueSeries = data?.revenueSeries ?? [];
  const recentBookings = data?.recentBookings ?? [];

  return (
    <div className="space-y-7">
      {/* Operational KPIs */}
      <section aria-label="Operational metrics" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
            Operations Summary
          </h2>
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
            {data === undefined ? "Awaiting API connection" : "Live"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            label="Total Bookings"
            value={formatStatCount(stats?.totalBookings)}
            badge="All Orders"
            icon={CalendarDays}
            tone="orange"
            to="/bookings"
          />
          <StatCard
            label="Total Partners"
            value={formatStatCount(stats?.totalPartners)}
            badge="Professionals"
            icon={Briefcase}
            tone="blue"
            to="/partners"
          />
          <StatCard
            label="Total Services"
            value={formatStatCount(stats?.totalServices)}
            badge="Catalog"
            icon={Layers}
            tone="indigo"
            to="/services"
          />
          <StatCard
            label="Active Bookings"
            value={formatStatCount(stats?.activeBookings)}
            badge="Ongoing"
            icon={Activity}
            tone="amber"
            to="/bookings"
          />
          <StatCard
            label="Completed Bookings"
            value={formatStatCount(stats?.completedBookings)}
            badge="Fulfilled"
            icon={CheckCircle2}
            tone="emerald"
            to="/bookings"
          />
        </div>
      </section>

      {/* Revenue & Commission KPIs */}
      <section aria-label="Revenue and commission overview" className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-400">
          Revenue &amp; Commission Overview
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard
            featured
            label="Gross Revenue"
            value={formatCurrencyStat(stats?.totalRevenue)}
            note="Total completed booking volume"
            badge="Revenue"
            icon={IndianRupee}
            to="/earnings"
          />
          <StatCard
            label="Company Commission"
            value={formatCurrencyStat(stats?.companyCommission)}
            note="Platform share across bookings"
            badge="Platform Fee"
            icon={Percent}
            tone="slate"
            to="/earnings"
          />
          <StatCard
            label="Franchise Earnings"
            value={formatCurrencyStat(stats?.franchiseEarnings)}
            note="Net territory revenue share"
            badge="Net Share"
            icon={Coins}
            tone="emerald"
            to="/earnings"
          />
        </div>
      </section>

      {/* Revenue & Booking Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                <BarChart3 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Revenue &amp; Commission Trend
                </h3>
                <p className="text-xs font-medium text-slate-500">
                  Gross revenue vs. company commission and franchise earnings
                </p>
              </div>
            </div>
            <Link
              to="/reports"
              className="text-xs font-bold text-[#e67300] hover:underline"
            >
              View Reports →
            </Link>
          </div>

          {isLoading && <LoadingState label="Loading revenue analytics…" />}

          {!isLoading && revenueSeries.length === 0 && (
            <EmptyState
              compact
              icon={TrendingUp}
              title="No Revenue Chart Data Yet"
              description="Revenue breakdown and commission trends will render here automatically once your backend dashboard API is connected."
            />
          )}

          {!isLoading && revenueSeries.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {revenueSeries.map((point) => (
                <div
                  key={point.period}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-4"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>{point.period}</span>
                    <span className="text-slate-400">
                      {point.bookingsCount} bookings
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400">
                        Gross
                      </p>
                      <p className="font-bold text-slate-800">
                        ₹{point.grossRevenue.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400">
                        Commission
                      </p>
                      <p className="font-bold text-slate-700">
                        ₹{point.companyCommission.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400">
                        Franchise
                      </p>
                      <p className="font-bold text-emerald-700">
                        ₹{point.franchiseEarnings.toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-200/70">
              <PieChart className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Booking Status Mix
              </h3>
              <p className="text-xs font-medium text-slate-500">
                Active vs. completed split
              </p>
            </div>
          </div>

          {!isLoading && stats === undefined ? (
            <EmptyState
              compact
              icon={PieChart}
              title="No Booking Metrics Available"
              description="Booking status breakdown appears here once booking APIs return live records."
            />
          ) : (
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-600">
                  Active Bookings
                </span>
                <span className="font-extrabold text-slate-900">
                  {formatStatCount(stats?.activeBookings)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-600">
                  Completed Bookings
                </span>
                <span className="font-extrabold text-emerald-700">
                  {formatStatCount(stats?.completedBookings)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-slate-600">
                  Total Bookings
                </span>
                <span className="font-extrabold text-[#e67300]">
                  {formatStatCount(stats?.totalBookings)}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recent Bookings */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Recent Bookings
            </h3>
            <p className="text-xs font-medium text-slate-500">
              Latest customer bookings routed to your franchise territory
            </p>
          </div>
          <Link
            to="/bookings"
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-[#ff8c00] hover:text-white"
          >
            <span>Open Bookings</span>
          </Link>
        </div>

        {isLoading && <LoadingState label="Loading recent bookings…" />}

        {!isLoading && recentBookings.length === 0 && (
          <EmptyState
            compact
            icon={CalendarDays}
            title="No Recent Bookings Found"
            description="New bookings assigned to your franchise area will appear in this list once connected."
            action={
              <Link
                to="/bookings"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Go to Booking Management
              </Link>
            }
          />
        )}

        {!isLoading && recentBookings.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3">Booking #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                      {booking.bookingNumber}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700">
                      {booking.customerName}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {booking.serviceName}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500">
                      {booking.partnerName ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right font-bold text-slate-900">
                      ₹{booking.totalAmount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
