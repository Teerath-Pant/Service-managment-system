import type { BookingStatus } from "@repo/shared/enums";

const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: "bg-slate-50 text-slate-500 border-slate-200",
  assigned: "bg-blue-50 text-blue-700 border-blue-100",
  accepted: "bg-indigo-50 text-indigo-700 border-indigo-100",
  partner_arrived: "bg-amber-50 text-amber-700 border-amber-100",
  in_progress: "bg-[#ff8f00]/10 text-[#e68000] border-[#ff8f00]/20",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-100",
  cancelled: "bg-red-50 text-red-600 border-red-100",
  refunded: "bg-purple-50 text-purple-700 border-purple-100",
};

const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  assigned: "Partner Assigned",
  accepted: "Confirmed",
  partner_arrived: "Partner Arrived",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

type BookingStatusBadgeProps = {
  status: BookingStatus;
};

const BookingStatusBadge = ({ status }: BookingStatusBadgeProps) => (
  <span
    className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide border whitespace-nowrap ${STATUS_STYLES[status]}`}
  >
    {STATUS_LABELS[status]}
  </span>
);

export default BookingStatusBadge;
