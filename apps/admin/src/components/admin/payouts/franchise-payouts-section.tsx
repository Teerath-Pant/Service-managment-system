import { PayoutStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Loader2 } from "lucide-react";
import { useState } from "react";

const PAGE_SIZE = 10;

const STATUS_STYLE: Record<PayoutStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  processing: "bg-blue-50 text-blue-700 border-blue-200/70",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  failed: "bg-rose-50 text-rose-700 border-rose-200/70",
};

function Settle({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const [reference, setReference] = useState("");
  const done = async () => {
    setReference("");
    await queryClient.invalidateQueries({ queryKey: rpc.franchisePayouts.key() });
  };
  const paid = useMutation(
    rpc.franchisePayouts.markPaid.mutationOptions({
      meta: { successMessage: "Marked as paid" },
      onSuccess: done,
    })
  );
  const failed = useMutation(
    rpc.franchisePayouts.markFailed.mutationOptions({
      meta: { successMessage: "Marked as failed" },
      onSuccess: done,
    })
  );
  const busy = paid.isPending || failed.isPending;
  return (
    <div className="flex items-center justify-end gap-2">
      <input
        value={reference}
        placeholder="Bank reference (UTR)"
        aria-label="Bank reference"
        onChange={(e) => {
          setReference(e.target.value);
        }}
        className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#ff8c00] focus:outline-none"
      />
      <button
        type="button"
        disabled={busy || reference.trim() === ""}
        onClick={() => {
          paid.mutate({ id, referenceId: reference.trim() });
        }}
        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
      >
        Mark paid
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          failed.mutate({ id, reason: "Failed" });
        }}
        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
      >
        Failed
      </button>
    </div>
  );
}

// The franchise's own share (after the 7-day hold) is paid out by hand from
// the gateway account, the same way as partner withdrawals.
export default function FranchisePayoutsSection() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, error } = useQuery(
    rpc.franchisePayouts.list.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      refetchInterval: pollEvery(30_000),
    })
  );

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
        <Building2 className="h-4 w-4 text-[#ff8c00]" />
        <p className="text-sm font-bold text-slate-800">Franchise Payouts</p>
        {data !== undefined && (
          <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
            {data.total}
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-3">Franchise</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Bank Account</th>
              <th className="px-4 py-3">Requested</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-6 py-3 text-right">Settlement</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  <Loader2 size={18} className="mx-auto animate-spin" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={6} className="px-6 py-6 text-center text-sm font-semibold text-rose-600">
                  {error.message}
                </td>
              </tr>
            )}
            {data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-xs font-semibold text-slate-400">
                  No franchise payout requests yet.
                </td>
              </tr>
            )}
            {data?.items.map((p) => (
              <tr key={p.id} className="align-top hover:bg-slate-50/60">
                <td className="px-6 py-4 font-semibold text-slate-800">{p.franchiseName}</td>
                <td className="px-4 py-4 font-extrabold tabular-nums text-slate-900">₹{p.amount}</td>
                <td className="px-4 py-4 text-xs text-slate-600">
                  {p.bank === null ? (
                    <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-semibold text-rose-600">
                      No bank account
                    </span>
                  ) : (
                    <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5">
                      <span className="block font-bold text-slate-700">
                        {p.bank.accountHolderName} · {p.bank.bankName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        A/c {p.bank.accountNumber} · IFSC {p.bank.ifscCode}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 text-xs font-medium text-slate-500">
                  {p.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </td>
                <td className="px-4 py-4">
                  <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[p.status]}`}>
                    {p.status}
                  </span>
                  {p.referenceId !== null && (
                    <span className="block pt-1 font-mono text-[11px] text-slate-400">Ref: {p.referenceId}</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {(p.status === "pending" || p.status === "processing") && <Settle id={p.id} />}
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
  );
}
