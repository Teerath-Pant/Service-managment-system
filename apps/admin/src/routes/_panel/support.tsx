import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, LifeBuoy, Loader2, UserCheck } from "lucide-react";
import { TicketPriority, TicketStatus } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/support")({
  component: AdminSupportPage,
});

const PAGE_SIZE = 15;
const selectClass =
  "text-xs font-bold text-slate-700 border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:border-[#ff8c00]";

function buildFranchiseFilter(value: string) {
  if (value === "unassigned") {
    return { unassigned: true as const };
  }
  if (value !== "") {
    return { franchiseId: value };
  }
  return {};
}

function AdminSupportPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<TicketPriority | "">("");
  const [franchiseFilter, setFranchiseFilter] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const franchisesQuery = useQuery(
    rpc.franchises.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );
  const franchises = franchisesQuery.data?.items ?? [];

  const { data, isLoading } = useQuery(
    rpc.support.listAll.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "" ? {} : { status }),
        ...(priority === "" ? {} : { priority }),
        ...buildFranchiseFilter(franchiseFilter),
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LifeBuoy}
        title="Support Tickets"
        description="Respond to customer and partner help requests, route tickets by franchise, and resolve issues."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} tickets
            </span>
          )
        }
        actions={
          <>
            <select
              aria-label="Filter by franchise"
              value={franchiseFilter}
              onChange={(e) => {
                setFranchiseFilter(e.target.value);
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All franchises</option>
              <option value="unassigned">Unassigned (Platform)</option>
              {franchises.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.city})
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(
                  TicketStatus.values.find((v) => v === e.target.value) ?? "",
                );
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All statuses</option>
              {TicketStatus.values.map((v) => (
                <option key={v} value={v}>
                  {v.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by priority"
              value={priority}
              onChange={(e) => {
                setPriority(
                  TicketPriority.values.find((v) => v === e.target.value) ?? "",
                );
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All priorities</option>
              {TicketPriority.values.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">Subject</th>
                <th className="px-4 py-3">From</th>
                <th className="px-4 py-3">Franchise</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="inline animate-spin" size={18} />
                  </td>
                </tr>
              )}
              {!isLoading && data?.items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-semibold text-slate-400"
                  >
                    No support tickets found.
                  </td>
                </tr>
              )}
              {data?.items.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => {
                    setOpenId(t.id);
                  }}
                  className="cursor-pointer transition-colors hover:bg-slate-50/70"
                >
                  <td className="max-w-xs px-6 py-3.5">
                    <p className="truncate font-bold text-slate-800">
                      {t.subject}
                    </p>
                    {t.bookingNumber !== null && (
                      <p className="mt-0.5 font-mono text-[11px] font-semibold text-slate-400">
                        Booking {t.bookingNumber}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-700">{t.userName}</p>
                    <p className="text-xs capitalize text-slate-400">
                      {t.userRole}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    {t.franchiseName === null ? (
                      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-500">
                        Unassigned
                      </span>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300] ring-1 ring-orange-200/70">
                          <Building2 size={11} />
                          {t.franchiseName}
                        </span>
                        {t.assignedStaffId !== null && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                            <UserCheck size={10} />
                            Staff assigned
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <TicketPriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-4 py-3.5">
                    <TicketStatusBadge status={t.status} />
                  </td>
                  <td className="whitespace-nowrap px-6 py-3.5 text-xs font-medium text-slate-500">
                    {formatWhen(t.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {data && data.items.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={data.total}
              itemsCount={data.items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {openId !== null && (
        <TicketThread
          ticketId={openId}
          isAdmin
          franchiseOptions={franchises.map((f) => ({
            id: f.id,
            name: `${f.name} (${f.city})`,
          }))}
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
