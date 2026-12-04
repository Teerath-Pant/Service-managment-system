import type { BookingAssignmentStatus } from "@repo/shared/enums";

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

type AssignmentStatusBadgeProps = {
  status: BookingAssignmentStatus;
};

const AssignmentStatusBadge = ({ status }: AssignmentStatusBadgeProps) => (
  <span
    className={`inline-block text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wide border whitespace-nowrap ${STATUS_STYLES[status]}`}
  >
    {STATUS_LABELS[status]}
  </span>
);

export default AssignmentStatusBadge;
