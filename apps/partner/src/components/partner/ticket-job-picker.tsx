import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import AssignmentStatusBadge from "@/components/partner/booking/assignment-status-badge";
import { formatDateTime } from "@/components/partner/booking/booking-format";

const optionClass =
  "flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-orange-200 has-checked:border-[#ff8c00] has-checked:bg-orange-50/60 has-focus-visible:ring-2 has-focus-visible:ring-[#ff8c00]/30";

// Which job a new ticket is about, shown with enough detail to tell them apart.
const TicketJobPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (bookingId: string) => void;
}) => {
  const { data, isLoading } = useQuery(
    rpc.bookings.getMyAssignments.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );

  return (
    <fieldset className="min-w-0 space-y-1.5">
      <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Related Job (Optional)
      </legend>

      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        <label className={optionClass}>
          <input
            type="radio"
            name="ticket-job"
            checked={value === ""}
            onChange={() => {
              onChange("");
            }}
            className="mt-1 shrink-0 accent-[#ff8c00]"
          />
          <span className="text-sm font-semibold text-slate-700">
            Not about a specific job
          </span>
        </label>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
            <Loader2 size={14} className="animate-spin" /> Loading jobs...
          </div>
        )}

        {(data?.items ?? []).map((assignment) => {
          const { booking } = assignment;
          return (
            <label key={assignment.id} className={optionClass}>
              <input
                type="radio"
                name="ticket-job"
                checked={value === assignment.bookingId}
                onChange={() => {
                  onChange(assignment.bookingId);
                }}
                className="mt-1 shrink-0 accent-[#ff8c00]"
              />
              <span className="min-w-0 flex-1 space-y-0.5">
                <span className="flex items-start justify-between gap-2">
                  <span className="truncate text-sm font-bold capitalize text-slate-900">
                    {booking.serviceName ?? "Service Assignment"}
                  </span>
                  {Number(booking.totalAmount) > 0 && (
                    <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                      ₹{booking.totalAmount}
                    </span>
                  )}
                </span>
                <span className="block text-xs text-slate-500">
                  {formatDateTime(booking.scheduledAt)}
                </span>
                <span className="block truncate text-xs text-slate-500">
                  {booking.customerName} · {booking.addressLine}
                </span>
                <span className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {booking.bookingNumber}
                  </span>
                  <AssignmentStatusBadge
                    status={assignment.status}
                    bookingStatus={booking.status}
                  />
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

export default TicketJobPicker;
