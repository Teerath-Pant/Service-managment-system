import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { LifeBuoy, Loader2 } from "lucide-react";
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

function AdminSupportPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<TicketPriority | "">("");
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useQuery(
    rpc.support.listAll.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "" ? {} : { status }),
        ...(priority === "" ? {} : { priority }),
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LifeBuoy}
        title="Support Tickets"
        description="Respond to customer and partner help requests, update priority, and resolve issues."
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
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="inline animate-spin" size={18} />
                  </td>
                </tr>
              )}
              {!isLoading && data?.items.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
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
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
