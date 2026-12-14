import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, ClipboardList, Loader2 } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import BookingDetailsModal from "@/components/admin/booking/booking-details-modal";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/admin/booking/booking-format";

export function RecentBookings() {
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isError, error } = useQuery(
    rpc.bookings.listAll.queryOptions({
      input: { page: 1, pageSize: 8 },
      refetchInterval: pollEvery(30_000),
    }),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
            <CalendarDays className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Recent Bookings
              </h2>
              {data !== undefined && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  {data.total} total
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-400">
              Latest customer requests and scheduled jobs
            </p>
          </div>
        </div>
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200/80 bg-orange-50/80 px-3.5 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100/80"
        >
          <span>View all bookings</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-slate-300" />
          <span className="text-xs font-medium">Loading recent bookings…</span>
        </div>
      )}

      {isError && (
        <div className="px-6 py-6 text-sm font-semibold text-rose-600">
          {error.message}
        </div>
      )}

      {!isLoading && data?.items.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
          <ClipboardList className="h-6 w-6 stroke-[1.5]" />
          <p className="text-xs font-bold">No bookings yet.</p>
        </div>
      )}

      {data !== undefined && data.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">Booking</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((b) => (
                <tr
                  key={b.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-6 py-3.5">
                    <span className="inline-flex rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                      {b.bookingNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">
                    {b.customerName}
                  </td>
                  <td className="max-w-64 truncate px-4 py-3.5 text-slate-600">
                    <span className="font-medium text-slate-700">
                      {b.serviceName ??
                        b.items.map((i) => i.packageName).join(", ")}
                    </span>
                    {b.serviceName !== null &&
                      b.serviceName !== "" &&
                      b.notes !== null && (
                      <span className="block truncate text-xs text-slate-400">
                        {b.notes}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-500">
                    {formatDateTime(b.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-slate-900 tabular-nums">
                    {formatCurrency(b.totalAmount)}
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(b.id);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        b.status === "pending"
                          ? "bg-[#ff8c00] text-white hover:bg-[#e67e00]"
                          : "bg-orange-50 text-[#e67300] hover:bg-orange-100"
                      }`}
                    >
                      {b.status === "pending" ? "Assign" : "View"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {openId !== null && (
        <BookingDetailsModal
          bookingId={openId}
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
