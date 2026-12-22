import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Phone, User, UserCheck } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { franchiseBookingMutations } from "@/apis/bookings.api";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { BookingStatusBadge } from "@/components/shared/status-badges";
import type { FranchiseBooking } from "@/schema/booking.schema";

interface BookingDetailsModalProps {
  booking: FranchiseBooking;
  onClose: () => void;
}

export function BookingDetailsModal({
  booking,
  onClose,
}: BookingDetailsModalProps) {
  const [selectedPartnerId, setSelectedPartnerId] = useState(
    booking.partnerId ?? "",
  );
  const queryClient = useQueryClient();
  const [cancelReason, setCancelReason] = useState("");
  const finished = ["completed", "cancelled", "refunded"].includes(booking.status);

  // Only partners who can really be assigned, the same list admin and staff get: approved,
  // active, offering this booking's service, and not off on the booking's weekday. The server
  // refuses anyone else, so listing them would only end in an error.
  const { data: partnersData, isLoading: partnersLoading } = useQuery(
    rpc.bookings.listPartnersForRequest.queryOptions({
      input: { id: booking.id },
    }),
  );
  const partners = partnersData ?? [];

  const done = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.bookings.key() });
    await queryClient.invalidateQueries({ queryKey: rpc.franchiseReports.key() });
    onClose();
  };
  const assignMutation = useMutation({
    ...franchiseBookingMutations.assignPartner(),
    meta: { successMessage: "Partner assigned" },
    onSuccess: done,
  });
  const cancelMutation = useMutation({
    ...franchiseBookingMutations.cancel(),
    meta: { successMessage: "Booking cancelled" },
    onSuccess: done,
  });

  const handleAssign = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedPartnerId.trim() === "") {
      return;
    }
    assignMutation.mutate({
      bookingId: booking.id,
      partnerId: selectedPartnerId.trim(),
    });
  };

  const handleCancel = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cancelReason.trim() === "") {
      return;
    }
    cancelMutation.mutate({
      bookingId: booking.id,
      reason: cancelReason.trim(),
    });
  };

  return (
    <FranchiseModal
      title={`Booking ${booking.bookingNumber}`}
      subtitle={`Scheduled for ${new Date(booking.scheduledAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}`}
      maxWidthClass="max-w-3xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Status & Summary */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="flex items-center gap-2.5">
            <BookingStatusBadge status={booking.status} />
            <span className="text-xs font-semibold text-slate-500">
              Total:{" "}
              <strong className="text-slate-900">₹{booking.totalAmount}</strong>
            </span>
          </div>
          <div className="text-xs text-slate-500">
            Franchise Share:{" "}
            <strong className="text-emerald-700">
              ₹{booking.franchiseCommission}
            </strong>
          </div>
        </div>

        {/* Customer & Address */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-slate-400">
              Customer
            </p>
            <p className="mt-2 flex items-center gap-2 font-bold text-slate-800">
              <User size={14} className="text-slate-400" />
              <span>{booking.customerName}</span>
            </p>
            <p className="mt-1 text-slate-500">{booking.customerEmail}</p>
            {booking.customerPhone !== null && (
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-600">
                <Phone size={13} className="text-slate-400" />
                <span>{booking.customerPhone}</span>
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/80 p-4 text-xs">
            <p className="font-bold uppercase tracking-wider text-slate-400">
              Service Address &amp; Partner
            </p>
            <p className="mt-2 flex items-start gap-2 text-slate-700">
              <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" />
              <span>{booking.addressLine}</span>
            </p>
            <p className="mt-2 flex items-center gap-2 font-semibold text-slate-700">
              <UserCheck size={14} className="text-slate-400" />
              <span>{booking.partnerName ?? "No partner assigned"}</span>
            </p>
          </div>
        </div>

        {/* Service Items */}
        <div className="overflow-hidden rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Service</th>
                <th className="px-4 py-2.5">Qty</th>
                <th className="px-4 py-2.5">Unit Price</th>
                <th className="px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {booking.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2.5 font-semibold text-slate-800">
                    {item.serviceName}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{item.quantity}</td>
                  <td className="px-4 py-2.5 text-slate-600">
                    ₹{item.unitPrice}
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                    ₹{item.totalPrice}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Assign Partner & Cancel */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <form
            onSubmit={(e) => {
              handleAssign(e);
            }}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Assign Partner
            </h4>
            <select
              aria-label="Select partner"
              value={selectedPartnerId}
              onChange={(e) => {
                setSelectedPartnerId(e.target.value);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
            >
              <option value="">
                {partnersLoading
                  ? "Loading partners…"
                  : partners.length > 0
                    ? "Choose a partner"
                    : "No approved partner available"}
              </option>
              {partners.map((p) => (
                <option key={p.partnerId} value={p.partnerId}>
                  {p.fullName}
                </option>
              ))}
            </select>
            {!partnersLoading && partners.length === 0 && (
              <p className="text-[11px] font-medium leading-snug text-slate-500">
                Only approved, active partners of your franchise who offer this service
                and are not off on the booking&apos;s day are listed. Approve a partner on
                the Partners page, and give them this service there.
              </p>
            )}
            <button
              type="submit"
              disabled={finished || assignMutation.isPending || selectedPartnerId === ""}
              className="w-full rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white hover:bg-[#e67e00] disabled:opacity-50"
            >
              {assignMutation.isPending ? "Assigning…" : "Assign Partner"}
            </button>
          </form>

          <form
            onSubmit={(e) => {
              handleCancel(e);
            }}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Cancel Booking
            </h4>
            <p className="text-[11px] font-medium text-slate-500">
              The job moves forward by itself as the partner works on it. Cancelling refunds the customer to their wallet.
            </p>
            <input
              type="text"
              value={cancelReason}
              disabled={finished}
              onChange={(e) => {
                setCancelReason(e.target.value);
              }}
              placeholder="Reason for cancelling"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={finished || cancelMutation.isPending || cancelReason.trim() === ""}
              className="w-full rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
            >
              {cancelMutation.isPending ? "Cancelling…" : "Cancel Booking"}
            </button>
          </form>
        </div>
      </div>
    </FranchiseModal>
  );
}
