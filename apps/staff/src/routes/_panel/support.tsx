import {
  StaffPermission,
  TicketPriority,
  TicketStatus,
} from "@repo/shared/enums";
import {
  formatWhen,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  LifeBuoy,
  Loader2,
  MessageSquareReply,
  ShieldAlert,
  UserCheck,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/staff/shared/page-header";
import { useStaffContext } from "@/hooks/use-staff-context";

export const Route = createFileRoute("/_panel/support")({
  component: SupportPage,
});

const PAGE_SIZE = 20;

const statusFilters: { value: "all" | TicketStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: TicketStatus.open, label: "Open" },
  { value: TicketStatus.in_progress, label: "In Progress" },
  { value: TicketStatus.resolved, label: "Resolved" },
  { value: TicketStatus.closed, label: "Closed" },
];

const priorityFilters: { value: "all" | TicketPriority; label: string }[] = [
  { value: "all", label: "Any Priority" },
  { value: TicketPriority.urgent, label: "Urgent" },
  { value: TicketPriority.high, label: "High" },
  { value: TicketPriority.medium, label: "Medium" },
  { value: TicketPriority.low, label: "Low" },
];

function SupportPage() {
  const { staff, isLoading: staffLoading, hasPermission } = useStaffContext();
  const canManageSupport = hasPermission(StaffPermission.manage_support);

  const [status, setStatus] = useState<"all" | TicketStatus>("all");
  const [priority, setPriority] = useState<"all" | TicketPriority>("all");
  const [assignedToMe, setAssignedToMe] = useState(false);
  const [sortBy, setSortBy] = useState<"updatedAt" | "priority">("updatedAt");
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);

  const query = useQuery({
    ...rpc.support.listAll.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
        ...(priority === "all" ? {} : { priority }),
        ...(assignedToMe && staff !== undefined
          ? { assignedStaffId: staff.userId }
          : {}),
        sortBy,
      },
    }),
    enabled: canManageSupport,
  });

  if (staffLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
        <span className="text-xs font-medium">Checking permissions...</span>
      </div>
    );
  }

  if (!canManageSupport) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Support Tickets"
          description="Review customer & partner issues assigned to your franchise."
          icon={LifeBuoy}
        />
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#ff8c00] ring-1 ring-amber-200/80">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            Support Permission Required
          </h2>
          <p className="mt-1 max-w-md text-xs font-medium text-slate-500">
            Your account does not currently have the Manage Support permission.
            Ask your franchise owner to enable it in Staff Management.
          </p>
        </div>
      </div>
    );
  }

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Tickets"
        description={
          staff === undefined
            ? "Review customer & partner issues, adjust priority, and reply in real time."
            : `Support queue scoped to ${staff.franchiseName} (${staff.franchiseCity}).`
        }
        icon={LifeBuoy}
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {total} {total === 1 ? "ticket" : "tickets"}
          </span>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                status === f.value
                  ? "bg-[#ff8c00] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {staff !== undefined && (
            <button
              type="button"
              onClick={() => {
                setAssignedToMe((prev) => !prev);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                assignedToMe
                  ? "border-emerald-600 bg-emerald-600 text-white shadow-xs"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <UserCheck size={13} />
              Assigned to Me
            </button>
          )}

          <select
            aria-label="Sort tickets"
            value={sortBy}
            onChange={(e) => {
              setSortBy(
                e.target.value === "priority" ? "priority" : "updatedAt",
              );
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
          >
            <option value="updatedAt">Sort: Latest Reply</option>
            <option value="priority">Sort: Priority (Urgent first)</option>
          </select>

          <select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => {
              setPriority(
                TicketPriority.values.find((v) => v === e.target.value) ??
                  "all",
              );
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
          >
            {priorityFilters.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {query.isLoading && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
            <span className="text-xs font-medium">Loading tickets...</span>
          </div>
        )}
        {!query.isLoading && items.length === 0 && (
          <div className="py-16 text-center text-sm font-medium text-slate-400">
            No support tickets match the selected filters.
          </div>
        )}
        {!query.isLoading && items.length > 0 && (
          <div className="divide-y divide-slate-100">
            {items.map((ticket) => {
              const isTicketAssignedToMe =
                ticket.assignedStaffId !== null &&
                staff !== undefined &&
                ticket.assignedStaffId === staff.userId;

              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => {
                    setOpenId(ticket.id);
                  }}
                  className="flex w-full flex-col gap-2 px-6 py-4 text-left transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {ticket.subject}
                      </span>
                      <TicketStatusBadge status={ticket.status} />
                      <TicketPriorityBadge priority={ticket.priority} />
                      {isTicketAssignedToMe && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200/70">
                          <UserCheck size={11} />
                          Assigned to you
                        </span>
                      )}
                      {!isTicketAssignedToMe &&
                        ticket.assignedStaffId !== null && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            <UserCheck size={11} />
                            Staff assigned
                          </span>
                        )}
                    </div>
                    <p className="line-clamp-1 text-xs text-slate-500">
                      {ticket.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-400">
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <UserRound size={12} /> {ticket.userName} ({ticket.userRole})
                      </span>
                      {ticket.franchiseName !== null && (
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Building2 size={12} /> {ticket.franchiseName}
                        </span>
                      )}
                      {ticket.bookingNumber !== null && (
                        <span className="inline-flex items-center gap-1 font-mono text-slate-500">
                          <CalendarCheck size={12} /> #{ticket.bookingNumber}
                        </span>
                      )}
                      {ticket.lastReplyByName !== null &&
                        ticket.lastReplyByName !== undefined && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600">
                            <MessageSquareReply size={11} />
                            Last reply: {ticket.lastReplyByName}
                            {ticket.lastReplyByRole !== null &&
                              ticket.lastReplyByRole !== undefined &&
                              ` (${ticket.lastReplyByRole})`}
                          </span>
                        )}
                      <span>Updated {formatWhen(ticket.updatedAt)}</span>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-[#ff8c00]">
                    Open Thread →
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3 text-xs font-semibold text-slate-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {openId !== null && (
        <TicketThread
          ticketId={openId}
          isAdmin
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
