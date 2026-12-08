import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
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
      refetchInterval: 10_000,
    }),
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-[#1f2937]">
          Recent Bookings
        </h2>
        <Link
          to="/bookings"
          className="text-sm font-medium text-orange-500 hover:text-orange-600"
        >
          View All
        </Link>
      </div>

      {isLoading && <p className="text-sm text-gray-400">Loading...</p>}
      {isError && (
        <p className="text-sm font-semibold text-red-600">{error.message}</p>
      )}
      {data?.items.length === 0 && (
        <p className="text-sm text-gray-400">No bookings yet.</p>
      )}

      {data !== undefined && data.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="text-gray-500 border-b border-gray-100">
              <tr>
                <th className="pb-3 pr-4 font-medium">Booking</th>
                <th className="pb-3 pr-4 font-medium">Customer</th>
                <th className="pb-3 pr-4 font-medium">Service</th>
                <th className="pb-3 pr-4 font-medium">Created</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 font-medium text-right">Amount</th>
                <th className="pb-3 font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.items.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="py-3 pr-4 font-medium text-[#1f2937]">
                    {b.bookingNumber}
                  </td>
                  <td className="py-3 pr-4 text-gray-600">{b.customerName}</td>
                  <td className="py-3 pr-4 text-gray-600 max-w-64 truncate">
                    {b.serviceName ??
                      b.items.map((i) => i.packageName).join(", ")}
                    {b.serviceName && b.notes !== null && (
                      <span className="block text-xs text-gray-400 truncate">
                        {b.notes}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-gray-600">
                    {formatDateTime(b.createdAt)}
                  </td>
                  <td className="py-3 pr-4">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="py-3 pr-4 font-medium text-[#1f2937] text-right">
                    {formatCurrency(b.totalAmount)}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(b.id);
                      }}
                      className="text-xs font-bold text-orange-500 hover:text-orange-600"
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
