import { StaffPermission } from "@repo/shared/enums";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, LifeBuoy, Loader2 } from "lucide-react";
import { useStaffContext } from "@/hooks/use-staff-context";

export function StaffRecentSupport() {
  const { hasPermission } = useStaffContext();
  const canSupport = hasPermission(StaffPermission.manage_support);

  const { data, isLoading } = useQuery(
    rpc.support.listAll.queryOptions({
      input: { page: 1, pageSize: 5 },
      enabled: canSupport,
    }),
  );

  if (!canSupport) {
    return null;
  }

  const items = data?.items ?? [];

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/70">
            <LifeBuoy size={17} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Recent Support Tickets
            </h3>
            <p className="text-xs font-medium text-slate-400">
              Latest customer &amp; partner help requests
            </p>
          </div>
        </div>
        <Link
          to="/support"
          className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-[#ff8c00] hover:text-white"
        >
          <span>Open Helpdesk</span>
          <ArrowRight size={13} />
        </Link>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-12 text-slate-400">
          <Loader2 size={18} className="animate-spin" />
          <span className="text-xs font-medium">Loading tickets…</span>
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="px-6 py-12 text-center text-xs font-semibold text-slate-400">
          No support tickets available yet.
        </div>
      )}

      {!isLoading && items.length > 0 && (
        <div className="divide-y divide-slate-100">
          {items.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 hover:bg-slate-50/60"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-800">
                  {t.subject}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {t.userName} ({t.userRole}) · {formatWhen(t.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <TicketPriorityBadge priority={t.priority} />
                <TicketStatusBadge status={t.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
