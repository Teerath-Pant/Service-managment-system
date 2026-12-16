import { StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Loader2 } from "lucide-react";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/staff/booking/booking-format";
import BookingStatusBadge from "@/components/staff/booking/booking-status-badge";
import { useStaffContext } from "@/hooks/use-staff-context";

export function StaffRecentBookings() {
  const { hasPermission } = useStaffContext();
  const canBookings = hasPermission(StaffPermission.manage_bookings);

  const { data, isLoading } = useQuery(
    rpc.bookings.listAll.queryOptions({
      input: { page: 1, pageSize: 6 },
      refetchInterval: pollEvery(30_000),
      enabled: canBookings,
    }),
  );

  if (!canBookings) {
    return null;
  }

  const items = data?.items ?? [];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
            <CalendarDays size={17} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Recent Bookings
            </h3>
            <p className="text-xs font-medium text-slate-400">
              Latest customer bookings requiring coordination
            </p>
          </div>
        </div>
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-[#ff8c00] hover:text-white"
        >
          <span>View All</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-xs font-medium">Loading bookings…</span>
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
          No bookings available yet.
        </div>
      )}

      {!isLoading && items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3">Booking #</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Scheduled</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                    {b.bookingNumber}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">
                    {b.customerName}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    {formatDateTime(b.scheduledAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="px-6 py-3.5 text-right font-bold text-slate-800 tabular-nums">
                    {formatCurrency(b.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
