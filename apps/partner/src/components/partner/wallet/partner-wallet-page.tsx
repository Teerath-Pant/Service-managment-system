import { EarningsStatus } from "@repo/shared/enums";
import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft, Banknote, Clock, Loader2, Wallet } from "lucide-react";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import noDataAnim from "@/assets/lottie/no-data.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";
import { PartnerStatCard } from "@/components/partner/shared/stat-card";

const PAGE_SIZE = 8;

const when = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

const STATUS_STYLE = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  processing: "bg-blue-50 text-blue-700 border-blue-200/70",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  failed: "bg-rose-50 text-rose-700 border-rose-200/70",
} as const;

const EARNING_STATUS_STYLE: Record<
  EarningsStatus,
  { label: string; badge: string }
> = {
  pending: {
    label: "On Hold",
    badge: "bg-amber-50 text-amber-700 border-amber-200/70",
  },
  settled: {
    label: "Settled",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  },
  reversed: {
    label: "Reversed",
    badge: "bg-rose-50 text-rose-700 border-rose-200/70",
  },
};

function getEarningBadge(status: EarningsStatus, availableAt: Date) {
  if (
    status === EarningsStatus.pending &&
    availableAt.getTime() <= Date.now()
  ) {
    return {
      label: "Available",
      badge: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    };
  }
  return EARNING_STATUS_STYLE[status];
}

const PartnerWalletPage = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"earnings" | "withdrawals">("earnings");
  const [page, setPage] = useState(1);
  const [amount, setAmount] = useState("");

  const summary = useQuery(
    rpc.partnerWallet.summary.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const earnings = useQuery(
    rpc.partnerWallet.earnings.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      enabled: tab === "earnings",
      refetchInterval: pollEvery(30_000),
    }),
  );
  const payouts = useQuery(
    rpc.partnerWallet.payouts.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      enabled: tab === "withdrawals",
      refetchInterval: pollEvery(30_000),
    }),
  );

  const withdraw = useMutation(
    rpc.partnerWallet.withdraw.mutationOptions({
      meta: {
        successMessage:
          "Withdrawal requested. We will pay it to your bank account.",
      },
      onSuccess: async () => {
        setAmount("");
        await queryClient.invalidateQueries({
          queryKey: rpc.partnerWallet.key(),
        });
      },
    }),
  );

  const available = summary.data?.availableBalance ?? "0.00";
  const list = tab === "earnings" ? earnings : payouts;

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={Wallet}
        title="My Wallet"
        description="Track your net earnings after commission and withdraw payouts to your bank account."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PartnerStatCard
          featured
          label="Available Balance"
          value={`₹${available}`}
          note={`Total earned ₹${summary.data?.totalEarned ?? "0.00"}`}
          badge="Withdrawable"
          icon={Wallet}
          tone="orange"
        />
        <PartnerStatCard
          label="On Hold"
          value={`₹${summary.data?.heldBalance ?? "0.00"}`}
          note="Released 7 days after each job is completed"
          badge="7-day hold"
          icon={Clock}
          tone="amber"
        />
        <PartnerStatCard
          label="Total Earned"
          value={`₹${summary.data?.totalEarned ?? "0.00"}`}
          note="Net partner share from completed jobs"
          badge="Lifetime"
          icon={ArrowDownLeft}
          tone="emerald"
        />
        <PartnerStatCard
          label="Total Withdrawn"
          value={`₹${summary.data?.totalWithdrawn ?? "0.00"}`}
          note={
            Number(summary.data?.pendingWithdrawal ?? 0) > 0
              ? `₹${summary.data?.pendingWithdrawal} pending approval`
              : "Paid to your bank account"
          }
          badge="Payouts"
          icon={Banknote}
          tone="blue"
        />
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <p className="text-sm font-bold text-slate-900">Request Withdrawal</p>
        {Number(available) < 0 && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            Your balance is currently negative (₹{available}) due to a
            post-payout refund reversal. New completed jobs will offset this
            before your next withdrawal.
          </p>
        )}
        {summary.data?.hasBankAccount === false && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
            Add a bank account first before withdrawing.{" "}
            <Link to="/bank-account" className="font-bold underline">
              Add bank account
            </Link>
          </p>
        )}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-2">
            <input
              value={amount}
              inputMode="decimal"
              placeholder="Amount in ₹"
              onChange={(event) => {
                setAmount(event.target.value);
              }}
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm font-semibold focus:border-[#ff8c00] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setAmount(available);
              }}
              className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Max
            </button>
          </div>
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
            className="w-full shrink-0 rounded-xl bg-[#ff8c00] px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50 sm:w-auto"
          >
            {withdraw.isPending ? "Requesting…" : "Withdraw"}
          </button>
        </div>
        {withdraw.isError && (
          <p className="text-xs font-semibold text-rose-600">
            {withdraw.error.message}
          </p>
        )}
        <p className="text-[11px] text-slate-400">
          Payouts are transferred to your primary bank account after verification.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex w-fit gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-xs">
          {(["earnings", "withdrawals"] as const).map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setTab(name);
                setPage(1);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                tab === name
                  ? "bg-[#ff8c00] text-white"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {list.isLoading && (
          <div className="flex justify-center rounded-2xl border border-slate-200/80 bg-white py-12 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}

        {!list.isLoading && list.data?.items.length === 0 && (
          <LottieEmptyState
            animationData={noDataAnim}
            title={
              tab === "earnings" ? "No earnings yet" : "No withdrawal history"
            }
            description={
              tab === "earnings"
                ? "Completed job payouts will show up here automatically."
                : "Your payout withdrawal requests will appear here."
            }
          />
        )}

        {tab === "earnings" &&
          earnings.data !== undefined &&
          earnings.data.items.length > 0 && (
            <ul className="space-y-2.5">
              {earnings.data.items.map((e) => {
                const statusInfo = getEarningBadge(e.status, e.availableAt);
                const isHeld =
                  e.status === EarningsStatus.pending &&
                  e.availableAt.getTime() > Date.now();
                const isReversed =
                  e.status === EarningsStatus.reversed ||
                  Number(e.netAmount) < 0;
                const amountLabel = isReversed
                  ? `-₹${Math.abs(Number(e.netAmount)).toFixed(2)}`
                  : `+₹${e.netAmount}`;

                return (
                  <li
                    key={e.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold capitalize text-slate-800">
                          {e.serviceName ?? "Service"}
                        </p>
                        <span className="inline-block whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-500">
                          {e.bookingNumber}
                        </span>
                        <span
                          className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusInfo.badge}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-500">
                        Job amount ₹{e.grossAmount} − commission ₹{e.platformFee}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {when(e.createdAt)}
                        {isHeld && ` · Releases ${when(e.availableAt)}`}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 whitespace-nowrap rounded-xl border px-2.5 py-1 text-sm font-extrabold tabular-nums ${
                        isReversed
                          ? "border-rose-200/70 bg-rose-50 text-rose-600"
                          : "border-emerald-200/70 bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {amountLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

        {tab === "withdrawals" &&
          payouts.data !== undefined &&
          payouts.data.items.length > 0 && (
            <ul className="space-y-2.5">
              {payouts.data.items.map((p) => (
                <li
                  key={p.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 tabular-nums">
                        ₹{p.amount}
                      </p>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[p.status]}`}
                      >
                        {p.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Requested {when(p.createdAt)}
                      {p.processedAt !== null &&
                        ` · Settled ${when(p.processedAt)}`}
                    </p>
                    {p.referenceId !== null && (
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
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
