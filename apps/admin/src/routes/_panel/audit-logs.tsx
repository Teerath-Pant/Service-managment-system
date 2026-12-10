import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, ScrollText } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/audit-logs")({
  component: AuditLogsPage,
});

const PAGE_SIZE = 20;

// entityType is the RPC namespace of the action.
const ENTITY_TYPES = [
  "partners.profile",
  "bookings",
  "coupons",
  "support",
  "payouts",
  "services.categories",
  "services.subCategories",
  "services.packages",
  "services.packages.addons",
  "services.packages.features",
];

const when = (d: Date) =>
  d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

const humanize = (s: string) =>
  s.replaceAll(/(?<a>[a-z])(?<b>[A-Z])/gu, "$<a> $<b>").toLowerCase();

function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [entityType, setEntityType] = useState("");

  const { data, isLoading } = useQuery(
    rpc.audit.list.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(entityType === "" ? {} : { entityType }),
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ScrollText}
        title="Audit Logs"
        description="Immutable log of every administrative action across the platform."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} events
            </span>
          )
        }
        actions={
          <select
            aria-label="Filter by area"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
          >
            <option value="">All areas</option>
            {ENTITY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">When</th>
                <th className="px-4 py-3">Admin</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Record</th>
                <th className="px-6 py-3">Details</th>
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
                    No activity recorded yet.
                  </td>
                </tr>
              )}
              {data?.items.map((log) => (
                <tr
                  key={log.id}
                  className="align-top transition-colors hover:bg-slate-50/60"
                >
                  <td className="whitespace-nowrap px-6 py-3.5 text-xs font-medium text-slate-500">
                    {when(log.createdAt)}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-slate-800">
                      {log.actorName ?? "Deleted user"}
                    </p>
                    <p className="text-xs text-slate-400">{log.actorEmail}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-full border border-orange-200/70 bg-orange-50 px-2.5 py-0.5 text-xs font-bold capitalize text-[#e67300]">
                      {humanize(log.action)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-semibold text-slate-600">
                      {log.entityType}
                    </p>
                    {log.entityId !== null && (
                      <p className="font-mono text-[11px] text-slate-400">
                        {log.entityId.slice(0, 8)}…
                      </p>
                    )}
                  </td>
                  <td className="max-w-xs px-6 py-3.5">
                    {log.metadata !== null && (
                      <code className="block break-all rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] text-slate-500">
                        {JSON.stringify(log.metadata)}
                      </code>
                    )}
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
    </div>
  );
}
