import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { TicketPriority, TicketStatus } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";

export const Route = createFileRoute("/_panel/support")({
  component: AdminSupportPage,
});

const PAGE_SIZE = 15;
const selectClass =
  "text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white";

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
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Support tickets</h1>
        <div className="flex gap-2">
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
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">Subject</th>
              <th className="py-3 px-4">From</th>
              <th className="py-3 px-4">Priority</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {isLoading && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  <Loader2 className="inline animate-spin" size={16} />
                </td>
              </tr>
            )}
            {data?.items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-slate-400">
                  No tickets.
                </td>
              </tr>
            )}
            {data?.items.map((t) => (
              <tr
                key={t.id}
                onClick={() => {
                  setOpenId(t.id);
                }}
                className="cursor-pointer hover:bg-slate-50"
              >
                <td className="py-3 px-4 max-w-xs">
                  <p className="font-semibold text-slate-800 truncate">
                    {t.subject}
                  </p>
                  {t.bookingNumber !== null && (
                    <p className="text-xs text-slate-400">
                      Booking {t.bookingNumber}
                    </p>
                  )}
                </td>
                <td className="py-3 px-4">
                  <p className="text-slate-700">{t.userName}</p>
                  <p className="text-xs text-slate-400 capitalize">
                    {t.userRole}
                  </p>
                </td>
                <td className="py-3 px-4">
                  <TicketPriorityBadge priority={t.priority} />
                </td>
                <td className="py-3 px-4">
                  <TicketStatusBadge status={t.status} />
                </td>
                <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                  {formatWhen(t.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.items.length > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          pageSize={PAGE_SIZE}
          totalItems={data.total}
          itemsCount={data.items.length}
          onPageChange={setPage}
        />
      )}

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
