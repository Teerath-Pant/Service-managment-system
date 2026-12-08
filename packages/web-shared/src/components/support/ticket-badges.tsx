import type { TicketPriority, TicketStatus } from "@repo/shared/enums";

const statusStyle: Record<TicketStatus, string> = {
  open: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
  closed: "bg-slate-100 text-slate-500",
};

const priorityStyle: Record<TicketPriority, string> = {
  low: "bg-slate-100 text-slate-500",
  medium: "bg-sky-50 text-sky-700",
  high: "bg-orange-50 text-orange-700",
  urgent: "bg-red-50 text-red-700",
};

const pill =
  "inline-block text-[10px] font-extrabold px-2 py-1 rounded uppercase tracking-wide";

export const TicketStatusBadge = ({ status }: { status: TicketStatus }) => (
  <span className={`${pill} ${statusStyle[status]}`}>
    {status.replaceAll("_", " ")}
  </span>
);

export const TicketPriorityBadge = ({
  priority,
}: {
  priority: TicketPriority;
}) => <span className={`${pill} ${priorityStyle[priority]}`}>{priority}</span>;

export const formatWhen = (d: Date) =>
  d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
