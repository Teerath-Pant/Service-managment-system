import { BookingStatus } from "@repo/shared/enums";
import { useMutation, useQuery } from "@tanstack/react-query";
import { MapPin, Phone, User, UserCheck } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { franchiseBookingMutations } from "@/apis/bookings.api";
import { franchisePartnerQueries } from "@/apis/partners.api";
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
  const [assignNotes, setAssignNotes] = useState("");
  const [nextStatus, setNextStatus] = useState<BookingStatus>(booking.status);
  const [statusReason, setStatusReason] = useState("");

  const { data: partnersData } = useQuery(
    franchisePartnerQueries.list({ page: 1, pageSize: 100 }),
  );
  const partners = partnersData?.items ?? [];

  const assignMutation = useMutation(franchiseBookingMutations.assignPartner());
  const statusMutation = useMutation(franchiseBookingMutations.updateStatus());

  const handleAssign = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedPartnerId.trim() === "") {
      return;
    }
    assignMutation.mutate({
      bookingId: booking.id,
      partnerId: selectedPartnerId.trim(),
      notes: assignNotes.trim() === "" ? undefined : assignNotes.trim(),
    });
  };

  const handleStatusUpdate = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    statusMutation.mutate({
      bookingId: booking.id,
      status: nextStatus,
      reason: statusReason.trim() === "" ? undefined : statusReason.trim(),
    });
  };

  return (
    <FranchiseModal
      title={`Booking ${booking.bookingNumber}`}
      subtitle={`Scheduled for ${new Date(booking.scheduledAt).toLocaleString("en-IN")}`}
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

        {/* Assign Partner & Update Status */}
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
                {partners.length > 0
                  ? "Choose a partner"
                  : "No partners loaded"}
              </option>
              {partners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={assignNotes}
              onChange={(e) => {
                setAssignNotes(e.target.value);
              }}
              placeholder="Dispatch notes (optional)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={assignMutation.isPending || selectedPartnerId === ""}
              className="w-full rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white hover:bg-[#e67e00] disabled:opacity-50"
            >
              {assignMutation.isPending ? "Assigning…" : "Assign Partner"}
            </button>
          </form>

          <form
            onSubmit={(e) => {
              handleStatusUpdate(e);
            }}
            className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Booking Status Management
            </h4>
            <select
              aria-label="Booking status"
              value={nextStatus}
              onChange={(e) => {
                const matched = BookingStatus.values.find(
                  (v) => v === e.target.value,
                );
                if (matched !== undefined) {
                  setNextStatus(matched);
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
            >
              {BookingStatus.values.map((st) => (
                <option key={st} value={st}>
                  {st.replaceAll("_", " ").toUpperCase()}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={statusReason}
              onChange={(e) => {
                setStatusReason(e.target.value);
              }}
              placeholder="Status note or cancellation reason"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={statusMutation.isPending}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
            >
              {statusMutation.isPending ? "Updating…" : "Update Status"}
            </button>
          </form>
        </div>
      </div>
    </FranchiseModal>
  );
}
