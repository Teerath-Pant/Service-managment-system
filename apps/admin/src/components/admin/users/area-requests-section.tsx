import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, Loader2, MapPinned, X } from "lucide-react";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 5;

const statusClass: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  rejected: "bg-rose-50 text-rose-700 border-rose-200/70",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

type Filter = "pending" | "all";

/** Partners asking to work in another pincode. Nothing changes until an admin approves. */
const AreaRequestsSection = () => {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("pending");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery(
    rpc.partners.profile.listAreaRequests.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        status: filter === "pending" ? "pending" : undefined,
      },
    }),
  );

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: rpc.partners.profile.listAreaRequests.key(),
      }),
      queryClient.invalidateQueries({
        queryKey: rpc.partners.profile.listAll.key(),
      }),
    ]);
  };

  const reviewMutation = useMutation(
    rpc.partners.profile.reviewAreaRequest.mutationOptions({
      onSuccess: refresh,
    }),
  );

  const approve = (id: string, name: string, pincode: string) => {
    if (
      !window.confirm(
        `Move ${name} to pincode ${pincode}? They will join that area's franchise and go offline.`,
      )
    ) {
      return;
    }
    reviewMutation.mutate({ id, approve: true });
  };

  const reject = (id: string, name: string) => {
    const reason = window.prompt(`Why is ${name}'s request not approved?`);
    if (reason === null) {
      return;
    }
    if (reason.trim().length < 3) {
      window.alert("Please write a short reason.");
      return;
    }
    reviewMutation.mutate({ id, approve: false, reason: reason.trim() });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-2">
          <MapPinned size={16} className="text-orange-500" />
          <h3 className="text-sm font-bold text-slate-800">
            Work area change requests
          </h3>
          {filter === "pending" && data !== undefined && data.total > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-700">
              {data.total} waiting
            </span>
          )}
        </div>
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-bold">
          {(["pending", "all"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => {
                setFilter(f);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1 capitalize ${filter === f ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 px-6 py-5 text-xs text-slate-400">
          <Loader2 size={14} className="animate-spin" /> Loading…
        </div>
      )}

      {!isLoading && data?.items.length === 0 && (
        <p className="px-6 py-5 text-xs text-slate-400">
          {filter === "pending"
            ? "No area change is waiting for approval."
            : "No area change requests yet."}
        </p>
      )}

      <ul className="divide-y divide-slate-100">
        {data?.items.map((r) => (
          <li
            key={r.id}
            className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
          >
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-bold text-slate-800">
                {r.partnerName}{" "}
                <span className="text-xs font-medium text-slate-400">
                  {r.partnerPhone}
                </span>
              </p>
              <p className="text-xs text-slate-600">
                {r.fromPostalCode ?? "—"}
                {r.fromFranchiseName ? ` (${r.fromFranchiseName})` : ""}
                {"  →  "}
                <b>{r.toPostalCode}</b>
                {r.toFranchiseName ? ` (${r.toFranchiseName})` : ""}
              </p>
              {r.rejectionReason && (
                <p className="text-[11px] text-rose-600">
                  Reason: {r.rejectionReason}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${statusClass[r.status] ?? ""}`}
              >
                {r.status}
              </span>
              {r.status === "pending" && (
                <>
                  <button
                    type="button"
                    disabled={reviewMutation.isPending}
                    onClick={() => {
                      approve(r.id, r.partnerName, r.toPostalCode);
                    }}
                    className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Check size={13} /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={reviewMutation.isPending}
                    onClick={() => {
                      reject(r.id, r.partnerName);
                    }}
                    className="flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                  >
                    <X size={13} /> Reject
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      {data !== undefined && data.totalPages > 1 && (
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
  );
};

export default AreaRequestsSection;
