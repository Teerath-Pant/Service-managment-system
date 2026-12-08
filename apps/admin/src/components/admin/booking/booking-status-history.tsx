import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2, History } from "lucide-react";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import { formatDateTime } from "@/components/admin/booking/booking-format";

type BookingStatusHistoryProps = {
  bookingId: string;
};

const BookingStatusHistory = ({ bookingId }: BookingStatusHistoryProps) => {
  const historyQuery = rpc.bookings.getStatusHistory.queryOptions({
    input: { id: bookingId },
  });
  const { data, isLoading } = useQuery(historyQuery);

  return (
    <div>
      <p className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
        <History size={12} className="stroke-[2.5]" />
        Status History
      </p>

      {isLoading && (
        <div className="flex items-center gap-2 text-slate-400 py-3">
          <Loader2 size={14} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading history...</span>
        </div>
      )}

      {!isLoading && (!data || data.length === 0) && (
        <p className="text-xs font-medium text-slate-400 py-2">
          No status changes recorded yet.
        </p>
      )}

      {!isLoading && data && data.length > 0 && (
        <ul className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
          {data.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2">
                {entry.oldStatus && (
                  <>
                    <BookingStatusBadge status={entry.oldStatus} />
                    <span className="text-slate-300">→</span>
                  </>
                )}
                <BookingStatusBadge status={entry.newStatus} />
              </div>
              <span className="text-slate-400 font-medium whitespace-nowrap">
                {formatDateTime(entry.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default BookingStatusHistory;
