import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Banknote, Loader2, Wallet } from "lucide-react";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";

const PAGE_SIZE = 8;

const when = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

const STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-blue-50 text-blue-700",
  paid: "bg-emerald-50 text-emerald-700",
  failed: "bg-red-50 text-red-600",
} as const;

// Two wallets: what you can withdraw now (earnings), and what was paid out.
const PartnerWalletPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"earnings" | "withdrawals">("earnings");
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState("");

  const summary = useQuery(
    rpc.partnerWallet.summary.queryOptions({ refetchInterval: 10_000 }),
  );
  const earnings = useQuery(
    rpc.partnerWallet.earnings.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      enabled: tab === "earnings",
      refetchInterval: 10_000,
    }),
  );
  const payouts = useQuery(
    rpc.partnerWallet.payouts.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      enabled: tab === "withdrawals",
      refetchInterval: 10_000,
    }),
  );

  const withdraw = useMutation(
    rpc.partnerWallet.withdraw.mutationOptions({
      meta: { successMessage: "Withdrawal requested. We will pay it to your bank account." },
      onSuccess: async () => {
        setAmount("");
        await queryClient.invalidateQueries({ queryKey: rpc.partnerWallet.key() });
      },
    }),
  );

  const available = summary.data?.availableBalance ?? "0.00";
  const list = tab === "earnings" ? earnings : payouts;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          My Wallet
        </h2>
        <p className="text-sm font-medium text-slate-400 mt-0.5">
          Your earnings after our commission, and what has been paid to you
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-linear-to-br from-[#ff8c00] to-orange-500 p-5 text-white shadow-md">
          <div className="flex items-center gap-2 text-sm font-semibold opacity-90">
            <Wallet size={16} /> Earnings wallet
          </div>
          <p className="mt-1 text-4xl font-extrabold">₹{available}</p>
          <p className="mt-2 text-[11px] font-medium opacity-90">
            Available to withdraw · Total earned ₹
            {summary.data?.totalEarned ?? "0.00"}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Banknote size={16} /> Total withdrawn
          </div>
          <p className="mt-1 text-4xl font-extrabold text-slate-900">
            ₹{summary.data?.totalWithdrawn ?? "0.00"}
          </p>
          <p className="mt-2 text-[11px] font-medium text-slate-400">
            Paid to your bank account
            {Number(summary.data?.pendingWithdrawal ?? 0) > 0 &&
              ` · ₹${summary.data?.pendingWithdrawal} waiting to be paid`}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <p className="text-sm font-bold text-slate-800">Withdraw money</p>
        {summary.data?.hasBankAccount === false && (
          <p className="text-xs font-semibold text-amber-700">
            Add a bank account first.{" "}
            <Link to="/bank-account" className="underline">
              Add bank account
            </Link>
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <input
            value={amount}
            inputMode="decimal"
            placeholder="Amount in ₹"
            onChange={(event) => {
              setAmount(event.target.value);
            }}
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="button"
            onClick={() => {
              setAmount(available);
            }}
            className="rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-600"
          >
            All
          </button>
          <button
            type="button"
            disabled={
              withdraw.isPending ||
              amount === "" ||
              summary.data?.hasBankAccount !== true
            }
            onClick={() => {
              withdraw.mutate({ amount });
            }}
            className="rounded-xl bg-[#ff8c00] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
          >
            {withdraw.isPending ? "Requesting..." : "Withdraw"}
          </button>
        </div>
        {withdraw.isError && (
          <p className="text-xs font-semibold text-red-600">
            {withdraw.error.message}
          </p>
        )}
        <p className="text-[11px] text-slate-400">
          Money is sent to your primary bank account after our team approves it.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex gap-2">
          {(["earnings", "withdrawals"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setTab(name);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold capitalize ${
                tab === name
                  ? "border-[#e68000] bg-[#ff8f00] text-white"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {list.isLoading && (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}
        {list.data?.items.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
            {tab === "earnings"
              ? "No earnings yet. They appear when you complete a job."
              : "No withdrawals yet."}
          </p>
        )}

        {tab === "earnings" && (
          <ul className="space-y-2">
            {earnings.data?.items.map((e) => (
              <li
                key={e.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">
                    {e.serviceName ?? "Service"}{" "}
                    <span className="text-[11px] font-semibold text-slate-400">
                      {e.bookingNumber}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    Job amount ₹{e.grossAmount} − commission ₹{e.platformFee}
                  </p>
                  <p className="text-[11px] text-slate-400">{when(e.createdAt)}</p>
                </div>
                <p className="text-sm font-extrabold text-emerald-600">
                  +₹{e.netAmount}
                </p>
              </li>
            ))}
          </ul>
        )}

        {tab === "withdrawals" && (
          <ul className="space-y-2">
            {payouts.data?.items.map((p) => (
              <li
                key={p.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-800">
                    ₹{p.amount}{" "}
                    <span
                      className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLE[p.status]}`}
                    >
                      {p.status}
                    </span>
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Requested {when(p.createdAt)}
                    {p.processedAt !== null && ` · Settled ${when(p.processedAt)}`}
                  </p>
                  {p.referenceId !== null && (
                    <p className="text-[11px] text-slate-500">
                      Reference: {p.referenceId}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {list.data && list.data.items.length > 0 && (
          <Pagination
            page={list.data.page}
            totalPages={list.data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={list.data.total}
            itemsCount={list.data.items.length}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
};

export default PartnerWalletPage;
