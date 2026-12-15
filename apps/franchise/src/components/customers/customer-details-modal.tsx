import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Mail, MapPin, Phone, User } from "lucide-react";
import { franchiseCustomerQueries } from "@/apis/customers.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { BookingStatusBadge } from "@/components/shared/status-badges";
import type { FranchiseCustomer } from "@/schema/customer.schema";

interface CustomerDetailsModalProps {
  customer: FranchiseCustomer;
  onClose: () => void;
}

export function CustomerDetailsModal({
  customer,
  onClose,
}: CustomerDetailsModalProps) {
  const { data: details, isLoading } = useQuery(
    franchiseCustomerQueries.detail(customer.id),
  );

  const activeCustomer = details?.customer ?? customer;
  const bookings = details?.bookings ?? [];

  return (
    <FranchiseModal
      title={activeCustomer.fullName}
      subtitle="Customer contact information and territory booking history"
      maxWidthClass="max-w-2xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 sm:grid-cols-2">
          <div className="space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-slate-400">
              Contact Information
            </p>
            <p className="flex items-center gap-2 font-bold text-slate-800">
              <User size={13} className="text-slate-400" />
              <span>{activeCustomer.fullName}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Mail size={13} className="text-slate-400" />
              <span>{activeCustomer.email}</span>
            </p>
            <p className="flex items-center gap-2 text-slate-600">
              <Phone size={13} className="text-slate-400" />
              <span>{activeCustomer.phone ?? "No phone provided"}</span>
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <p className="font-bold uppercase tracking-wider text-slate-400">
              Address &amp; Activity
            </p>
            <p className="flex items-start gap-2 text-slate-600">
              <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
              <span>
                {activeCustomer.addressLine ??
                  activeCustomer.city ??
                  "No address recorded"}
              </span>
            </p>
            <div className="flex items-center gap-4 pt-1">
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Total Bookings
                </p>
                <p className="font-extrabold text-slate-900">
                  {activeCustomer.totalBookings}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Total Spent
                </p>
                <p className="font-extrabold text-[#e67300]">
                  ₹{activeCustomer.totalSpent}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Booking History
          </h4>
          {isLoading && <LoadingState label="Loading booking history…" />}
          {!isLoading && bookings.length === 0 && (
            <EmptyState
              compact
              icon={CalendarDays}
              title="No Booking History Found"
              description="Previous and upcoming bookings placed by this customer will appear here once connected."
            />
          )}
          {!isLoading && bookings.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200/80">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Booking #</th>
                    <th className="px-4 py-2.5">Service</th>
                    <th className="px-4 py-2.5">Partner</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5 font-mono font-bold text-slate-800">
                        {item.bookingNumber}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">
                        {item.serviceName}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500">
                        {item.partnerName ?? "Unassigned"}
                      </td>
                      <td className="px-4 py-2.5">
                        <BookingStatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                        ₹{item.totalAmount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </FranchiseModal>
  );
}
