import Pagination from "@shared/components/pagination";
import { useQuery } from "@tanstack/react-query";
import { ScrollText } from "lucide-react";
import { useState } from "react";
import { franchiseAuditQueries } from "@/apis/audit.api";
import { franchiseStaffQueries } from "@/apis/staff.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

const PAGE_SIZE = 20;

const ENTITY_OPTIONS: { value: string; label: string }[] = [
  { value: "", label: "All Areas" },
  { value: "bookings", label: "Bookings (Assign / Cancel)" },
  { value: "franchiseServices", label: "Services & Pricing" },
  { value: "coupons", label: "Coupons" },
  { value: "banners", label: "Banners" },
  { value: "partners.profile", label: "Partners & KYC" },
  { value: "support", label: "Support Tickets" },
];

const formatWhen = (d: Date) =>
  d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

const humanizeAction = (s: string) =>
  s.replaceAll(/(?<a>[a-z])(?<b>[A-Z])/gu, "$<a> $<b>").toLowerCase();

export function AuditLogsView() {
  const [page, setPage] = useState(1);
  const [entityType, setEntityType] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");

  const staffQuery = useQuery(
    franchiseStaffQueries.list({ page: 1, pageSize: 100 }),
  );
  const staffMembers = staffQuery.data?.items ?? [];

  const { data, isLoading } = useQuery(
    franchiseAuditQueries.list({
      page,
      pageSize: PAGE_SIZE,
      ...(entityType === "" ? {} : { entityType }),
      ...(selectedUserId === "" ? {} : { userId: selectedUserId }),
    }),
  );

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={ScrollText}
        title="Activity & Audit Log"
        description="Track changes made across bookings, service pricing, coupons, banners, partners, and support by your team."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} {data.total === 1 ? "event" : "events"}
            </span>
          )
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter logs by staff member"
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
            >
              <option value="">All Team Members</option>
              {staffMembers.map((member) => (
                <option key={member.userId} value={member.userId}>
                  {member.fullName}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter logs by area"
              value={entityType}
              onChange={(e) => {
                setEntityType(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
            >
              {ENTITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {isLoading && <LoadingState label="Loading activity log…" />}

        {!isLoading && items.length === 0 && (
          <EmptyState
            icon={ScrollText}
            title="No activity recorded yet"
            description="Staff and owner updates across bookings, pricing, coupons, banners, and support appear here automatically."
          />
        )}

        {!isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3">When</th>
                  <th className="px-4 py-3">Team Member</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Area &amp; Record</th>
                  <th className="px-6 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((log) => (
                  <tr
                    key={log.id}
                    className="align-top transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-3.5 text-xs font-medium text-slate-500">
                      {formatWhen(log.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-800">
                          {log.actorName ?? "Deleted user"}
                        </p>
                        {log.actorRole !== null &&
                          log.actorRole !== undefined && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                              {log.actorRole}
                            </span>
                          )}
                      </div>
                      <p className="text-xs text-slate-400">{log.actorEmail}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-full border border-orange-200/70 bg-orange-50 px-2.5 py-0.5 text-xs font-bold capitalize text-[#e67300]">
                        {humanizeAction(log.action)}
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
                        <code className="block whitespace-normal break-all rounded-lg border border-slate-100 bg-slate-50 px-2 py-1 text-[11px] text-slate-500">
                          {JSON.stringify(log.metadata)}
                        </code>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data !== undefined && data.items.length > 0 && (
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
