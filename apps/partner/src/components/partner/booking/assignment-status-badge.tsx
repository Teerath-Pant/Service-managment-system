import type { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";

const STATUS_STYLES: Record<BookingAssignmentStatus, string> = {
  assigned: "bg-blue-50 text-blue-700 border-blue-100",
  accepted: "bg-emerald-50 text-emerald-700 border-emerald-100",
  rejected: "bg-red-50 text-red-600 border-red-100",
  expired: "bg-slate-50 text-slate-400 border-slate-200",
};

const STATUS_LABELS: Record<BookingAssignmentStatus, string> = {
  assigned: "New Request",
  accepted: "Accepted",
  rejected: "Rejected",
  expired: "Expired",
};

// Once the partner has accepted, the badge follows the job itself.
const JOB_BADGES: Partial<Record<BookingStatus, { label: string; style: string }>> = {
  partner_arrived: { label: "Arrived", style: "bg-amber-50 text-amber-700 border-amber-100" },
  in_progress: { label: "In Progress", style: "bg-sky-50 text-sky-700 border-sky-100" },
  completed: { label: "Completed", style: "bg-emerald-600 text-white border-emerald-600" },
  cancelled: { label: "Cancelled", style: "bg-red-50 text-red-600 border-red-100" },
  refunded: { label: "Refunded", style: "bg-slate-50 text-slate-500 border-slate-200" },
};

type AssignmentStatusBadgeProps = {
  status: BookingAssignmentStatus;
  bookingStatus?: BookingStatus;
};

const AssignmentStatusBadge = ({ status, bookingStatus }: AssignmentStatusBadgeProps) => {
  const job = status === "accepted" && bookingStatus ? JOB_BADGES[bookingStatus] : undefined;
  return (
    <span
      className={`inline-block text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide border whitespace-nowrap ${job?.style ?? STATUS_STYLES[status]}`}
    >
      {job?.label ?? STATUS_LABELS[status]}
    </span>
  );
};

export default AssignmentStatusBadge;
