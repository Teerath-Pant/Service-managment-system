import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  CalendarClock,
  CheckCircle,
  Clock,
  IndianRupee,
  Users,
} from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { formatCurrency } from "@/components/admin/booking/booking-format";

export function DashboardStats() {
  const { data, isError, error } = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({ refetchInterval: 10_000 }),
  );

  // "…" while loading, so a number is never made up.
  const stats = [
    { label: "Total Customers", value: data?.totalCustomers, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Approved Partners", value: data?.totalApprovedPartners, icon: Briefcase, color: "text-indigo-600", bg: "bg-indigo-50" },
    { label: "Pending Requests", value: data?.pendingBookings, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
    { label: "Active Bookings", value: data?.activeBookings, icon: CalendarClock, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Completed Bookings", value: data?.completedBookings, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
    { label: "Revenue (completed)", value: data && formatCurrency(data.totalRevenue), icon: IndianRupee, color: "text-emerald-600", bg: "bg-emerald-50" },
  ];

  return (
    <div className="space-y-3">
      {isError && (
        <p className="text-sm font-semibold text-red-600">{error.message}</p>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4"
            >
              <div className={`p-3 rounded-lg ${stat.bg} ${stat.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.label}</p>
                <p className="text-2xl font-semibold text-[#1f2937]">
                  {stat.value ?? "…"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
