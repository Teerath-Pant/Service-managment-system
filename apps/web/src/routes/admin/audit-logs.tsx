import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { rpc } from "@/lib/rpc";
import Pagination from "@/components/admin/shared/Pagination";

export const Route = createFileRoute("/admin/audit-logs")({
  component: AuditLogsPage,
});

const PAGE_SIZE = 20;

// entityType is the RPC namespace of the action.
const ENTITY_TYPES = [
  "partners.profile",
  "bookings",
  "coupons",
  "support",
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
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Audit logs</h1>
          <p className="text-sm text-slate-500">
            Every admin change: who did what, and to which record.
          </p>
        </div>
        <select
          aria-label="Filter by area"
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value);
            setPage(1);
          }}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
        >
          <option value="">All areas</option>
          {ENTITY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-wider">
            <tr>
              <th className="py-3 px-4">When</th>
              <th className="py-3 px-4">Admin</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Record</th>
              <th className="py-3 px-4">Details</th>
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
                  No activity yet.
                </td>
              </tr>
            )}
            {data?.items.map((log) => (
              <tr key={log.id} className="align-top">
                <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                  {when(log.createdAt)}
                </td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-800">
                    {log.actorName ?? "Deleted user"}
                  </p>
                  <p className="text-xs text-slate-400">{log.actorEmail}</p>
                </td>
                <td className="py-3 px-4 font-semibold text-slate-800 capitalize">
                  {humanize(log.action)}
                </td>
                <td className="py-3 px-4">
                  <p className="text-xs text-slate-500">{log.entityType}</p>
                  {log.entityId !== null && (
                    <p className="text-[11px] font-mono text-slate-400">
                      {log.entityId.slice(0, 8)}…
                    </p>
                  )}
                </td>
                <td className="py-3 px-4 max-w-xs">
                  {log.metadata !== null && (
                    <code className="block text-[11px] text-slate-500 break-all">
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
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          pageSize={PAGE_SIZE}
          totalItems={data.total}
          itemsCount={data.items.length}
          onPageChange={setPage}
        />
      )}
    </div>
  );
}
