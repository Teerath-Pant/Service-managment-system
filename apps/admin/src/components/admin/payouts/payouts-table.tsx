import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  XCircle,
} from "lucide-react";
import { PayoutStatus } from "@repo/shared/enums";
import type { AdminPayoutOutput } from "@repo/schemas/partner-wallet";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { PageHeader } from "@/components/admin/shared/page-header";
import { StatCard } from "@/components/admin/shared/stat-card";

const PAGE_SIZE = 10;

const FILTERS: { label: string; value: PayoutStatus | "all" }[] = [
  { label: "Pending", value: PayoutStatus.pending },
  { label: "Paid", value: PayoutStatus.paid },
  { label: "Failed", value: PayoutStatus.failed },
  { label: "All", value: "all" },
];

const STATUS_STYLE: Record<PayoutStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  processing: "bg-blue-50 text-blue-700 border-blue-200/70",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  failed: "bg-rose-50 text-rose-700 border-rose-200/70",
};

const when = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

// The money is sent from the bank by hand; here it is recorded as paid.
function SettleControls({ payout }: { payout: AdminPayoutOutput }) {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"paid" | "failed" | null>(null);
  const [text, setText] = useState("");

  const done = async () => {
    setMode(null);
    setText("");
    await queryClient.invalidateQueries({ queryKey: rpc.payouts.key() });
  };
  const paid = useMutation(
    rpc.payouts.markPaid.mutationOptions({
      meta: { successMessage: "Marked as paid. Partner notified." },
      onSuccess: done,
    }),
  );
  const failed = useMutation(
    rpc.payouts.markFailed.mutationOptions({
      meta: { successMessage: "Marked as failed. Partner notified." },
      onSuccess: done,
    }),
  );
  const busy = paid.isPending || failed.isPending;
  const error = paid.error?.message ?? failed.error?.message;

  if (mode === null) {
    return (
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("paid");
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Mark paid
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("failed");
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
        >
          <XCircle className="h-3.5 w-3.5" />
          Failed
        </button>
      </div>
    );
  }

  return (
    <div className="ml-auto w-56 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left">
      <input
        value={text}
        autoFocus
        placeholder={mode === "paid" ? "Bank reference (UTR)" : "Failure reason"}
        onChange={(event) => {
          setText(event.target.value);
        }}
        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#ff8c00] focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy || text.trim() === ""}
          onClick={() => {
            if (mode === "paid") {
              paid.mutate({ id: payout.id, referenceId: text });
            } else {
              failed.mutate({ id: payout.id, reason: text });
            }
          }}
          className="flex-1 rounded-lg bg-[#ff8c00] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#e67e00] disabled:opacity-50"
        >
          Confirm
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(null);
          }}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700"
        >
          Cancel
        </button>
      </div>
      {error !== undefined && (
        <p className="text-[11px] font-semibold text-rose-600">{error}</p>
      )}
    </div>
  );
}

export default function PayoutsTable() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PayoutStatus | "all">(
    PayoutStatus.pending,
  );

  const { data, isLoading, isError, error } = useQuery(
    rpc.payouts.list.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
      },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const pageTotalAmount =
    data?.items.reduce((acc, item) => acc + Number(item.amount || 0), 0) ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Banknote}
        title="Partner Payouts"
        description="Review withdrawal requests, transfer to partner bank accounts, and record UTR references."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
              {data.total} {status === "all" ? "requests" : status}
            </span>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Matching Requests"
          value={data?.total ?? "…"}
          note={`Filtered by: ${status}`}
          badge="Queue"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Page Volume"
          value={data ? `₹${pageTotalAmount.toFixed(2)}` : "…"}
          note={`Across ${data?.items.length ?? 0} rows on page ${page}`}
          badge="Amount"
          icon={IndianRupee}
          tone="emerald"
        />
        <StatCard
          label="Settlement Method"
          value="Manual UTR"
          note="Transfer via bank & confirm reference"
          badge="Workflow"
          icon={Building2}
          tone="indigo"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <p className="text-sm font-bold text-slate-800">
            Withdrawal Requests
          </p>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 p-1">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => {
                  setStatus(filter.value);
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  status === filter.value
                    ? "bg-[#ff8c00] text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-6 py-3">Partner</th>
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
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 size={18} className="mx-auto animate-spin" />
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-6 text-center text-sm font-semibold text-rose-600"
                  >
                    {error.message}
                  </td>
                </tr>
              )}
              {data?.items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-semibold text-slate-400"
                  >
                    No withdrawal requests found for this status.
                  </td>
                </tr>
              )}
              {data?.items.map((p) => (
                <tr
                  key={p.id}
                  className="align-top transition-colors hover:bg-slate-50/60"
                >
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {p.partnerName}
                    <span className="block text-xs font-normal text-slate-400">
                      {p.partnerPhone}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-extrabold text-slate-900 tabular-nums">
                    ₹{p.amount}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600">
                    {p.bank === null ? (
                      <span className="inline-flex rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 font-semibold text-rose-600">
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
                    {when(p.createdAt)}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[p.status]}`}
                    >
                      {p.status}
                    </span>
                    {p.referenceId !== null && (
                      <span className="block pt-1 font-mono text-[11px] text-slate-400">
                        Ref: {p.referenceId}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {(p.status === "pending" || p.status === "processing") && (
                      <SettleControls payout={p} />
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
