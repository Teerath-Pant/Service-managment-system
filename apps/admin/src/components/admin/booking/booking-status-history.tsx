import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, History, Loader2 } from "lucide-react";
import type { BookingStatus } from "@repo/shared/enums";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import { formatDateTime } from "@/components/admin/booking/booking-format";

type BookingStatusHistoryProps = {
  bookingId: string;
};

function getCurrentStepDotClass(status: BookingStatus): string {
  if (status === "completed") {
    return "bg-emerald-500 ring-4 ring-emerald-100 text-white";
  }
  if (status === "cancelled" || status === "refunded") {
    return "bg-rose-500 ring-4 ring-rose-100 text-white";
  }
  return "bg-[#ff8c00] ring-4 ring-orange-100 text-white";
}

const BookingStatusHistory = ({ bookingId }: BookingStatusHistoryProps) => {
  const historyQuery = rpc.bookings.getStatusHistory.queryOptions({
    input: { id: bookingId },
  });
  const { data, isLoading } = useQuery(historyQuery);

  // Show steps chronologically from initial status down to current status.
  const steps = data === undefined ? [] : [...data].toReversed();

  return (
    <div>
      <p className="mb-3 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <History size={12} className="stroke-[2.5]" />
        Status History
      </p>

      {isLoading && (
        <div className="flex items-center gap-2 py-3 text-slate-400">
          <Loader2 size={14} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading history...</span>
        </div>
      )}

      {!isLoading && steps.length === 0 && (
        <p className="py-2 text-xs font-medium text-slate-400">
          No status changes recorded yet.
        </p>
      )}

      {!isLoading && steps.length > 0 && (
        <ol className="max-h-64 space-y-0 overflow-y-auto pr-1">
          {steps.map((entry, index) => {
            const isLast = index === steps.length - 1;
            const isDone = !isLast || entry.newStatus === "completed";

            return (
              <li key={entry.id} className="relative flex gap-3.5">
                {/* Step node + connecting vertical line */}
                <div className="flex flex-col items-center">
                  <span
                    className={`relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      isLast
                        ? getCurrentStepDotClass(entry.newStatus)
                        : "bg-emerald-500 text-white"
                    }`}
                  >
                    {isDone ? (
                      <Check size={11} className="stroke-[3]" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-white" />
                    )}
                  </span>
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="my-1 w-0.5 flex-1 bg-emerald-200"
                    />
                  )}
                </div>

                {/* Step label & timestamp */}
                <div
                  className={`flex flex-1 items-start justify-between gap-3 ${
                    isLast ? "pb-1" : "pb-4"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <BookingStatusBadge status={entry.newStatus} />
                    {entry.oldStatus !== null && (
                      <span className="text-[11px] font-medium text-slate-400">
                        from {entry.oldStatus.replaceAll("_", " ")}
                      </span>
                    )}
                  </div>
                  <span className="whitespace-nowrap pt-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
                    {formatDateTime(entry.createdAt)}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
};

export default BookingStatusHistory;
