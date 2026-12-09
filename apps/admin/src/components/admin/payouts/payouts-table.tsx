import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { PayoutStatus } from "@repo/shared/enums";
import type { AdminPayoutOutput } from "@repo/schemas/partner-wallet";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";

const PAGE_SIZE = 10;

const FILTERS: { label: string; value: PayoutStatus | "all" }[] = [
  { label: "Pending", value: PayoutStatus.pending },
  { label: "Paid", value: PayoutStatus.paid },
  { label: "Failed", value: PayoutStatus.failed },
  { label: "All", value: "all" },
];

const STATUS_STYLE: Record<PayoutStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-600",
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
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setMode("paid");
          }}
          className="text-xs font-bold text-emerald-600 hover:underline"
        >
          Mark paid
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("failed");
          }}
          className="text-xs font-bold text-red-500 hover:underline"
        >
          Failed
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <input
        value={text}
        autoFocus
        placeholder={mode === "paid" ? "Bank reference (UTR)" : "Reason"}
        onChange={(event) => {
          setText(event.target.value);
        }}
        className="w-48 rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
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
          className="rounded-lg bg-[#ff8f00] px-3 py-1 text-xs font-bold text-white disabled:opacity-50"
        >
          Confirm
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(null);
          }}
          className="text-xs font-bold text-slate-400"
        >
          Cancel
        </button>
      </div>
      {error !== undefined && (
        <p className="text-[11px] font-semibold text-red-600">{error}</p>
      )}
    </div>
  );
}

export default function PayoutsTable() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PayoutStatus | "all">(PayoutStatus.pending);

  const { data, isLoading, isError, error } = useQuery(
    rpc.payouts.list.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
      },
      refetchInterval: 10_000,
    }),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1f2937]">Partner Payouts</h1>
        <p className="text-sm text-gray-500">
          Withdrawal requests from partners. Send the money from your bank,
          then mark it paid with the bank reference.
        </p>
      </div>

      <div className="flex gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
            className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold ${
              status === filter.value
                ? "border-[#e68000] bg-[#ff8f00] text-white"
                : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3">Partner</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Bank account</th>
              <th className="px-4 py-3">Requested</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  <Loader2 size={18} className="mx-auto animate-spin" />
                </td>
              </tr>
            )}
            {isError && (
              <tr>
                <td colSpan={6} className="py-6 text-center text-red-600">
                  {error.message}
                </td>
              </tr>
            )}
            {data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400">
                  No withdrawals here.
                </td>
              </tr>
            )}
            {data?.items.map((p) => (
              <tr key={p.id} className="align-top">
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {p.partnerName}
                  <span className="block text-xs font-normal text-slate-400">
                    {p.partnerPhone}
                  </span>
                </td>
                <td className="px-4 py-3 font-bold text-slate-800">₹{p.amount}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {p.bank === null ? (
                    <span className="font-semibold text-red-500">
                      No bank account
                    </span>
                  ) : (
                    <>
                      <span className="block font-semibold">
                        {p.bank.accountHolderName} · {p.bank.bankName}
                      </span>
                      A/c {p.bank.accountNumber} · IFSC {p.bank.ifscCode}
                    </>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">
                  {when(p.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLE[p.status]}`}
                  >
                    {p.status}
                  </span>
                  {p.referenceId !== null && (
                    <span className="block pt-1 text-[11px] text-slate-400">
                      Ref {p.referenceId}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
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
