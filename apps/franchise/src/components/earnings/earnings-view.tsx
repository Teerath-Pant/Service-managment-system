import Pagination from "@shared/components/pagination";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRightLeft,
  Banknote,
  Clock,
  Coins,
  IndianRupee,
  Percent,
  Search,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import {
  franchiseEarningsMutations,
  franchiseEarningsQueries,
  franchiseWalletKey,
} from "@/apis/earnings.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { PayoutStatusBadge } from "@/components/shared/status-badges";

const PAGE_SIZE = 10;

type EarningsTab = "transactions" | "payouts";

function formatMoney(value: string | undefined): string {
  if (value === undefined || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return value;
  }
  return `₹${numeric.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

const inputClass =
  "rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none";

function WithdrawCard({
  available,
  hasBank,
}: {
  available: string;
  hasBank: boolean;
}) {
  const queryClient = useQueryClient();
  const [amount, setAmount] = useState("");
  const [bank, setBank] = useState({
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    bankName: "",
  });
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: franchiseWalletKey() });
  };
  const withdraw = useMutation({
    ...franchiseEarningsMutations.withdraw(),
    onSuccess: async () => {
      setAmount("");
      await refresh();
    },
  });
  const saveBank = useMutation({
    ...franchiseEarningsMutations.setBank(),
    onSuccess: refresh,
  });

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label
            htmlFor="withdraw-amount"
            className="text-[10px] font-bold uppercase tracking-wider text-slate-400"
          >
            Withdraw (max {formatMoney(available)})
          </label>
          <input
            id="withdraw-amount"
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
            }}
            placeholder="Amount in ₹"
            className={`${inputClass} block w-44`}
          />
        </div>
        <button
          type="button"
          disabled={
            withdraw.isPending || !hasBank || amount.trim() === ""
          }
          onClick={() => {
            withdraw.mutate({ amount: amount.trim() });
          }}
          className="rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00] disabled:opacity-50"
        >
          {withdraw.isPending ? "Requesting…" : "Request withdrawal"}
        </button>
        <p className="text-[11px] font-medium text-slate-500">
          Earnings can be withdrawn 7 days after the job is completed.
        </p>
      </div>
      {withdraw.isError && (
        <p className="text-xs font-semibold text-rose-600">
          {withdraw.error.message}
        </p>
      )}

      {!hasBank && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="text-xs font-bold text-slate-700">
            Add a bank account to withdraw
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            <input
              aria-label="Account holder name"
              placeholder="Account holder name"
              value={bank.accountHolderName}
              onChange={(e) => {
                setBank({ ...bank, accountHolderName: e.target.value });
              }}
              className={inputClass}
            />
            <input
              aria-label="Account number"
              placeholder="Account number"
              value={bank.accountNumber}
              onChange={(e) => {
                setBank({ ...bank, accountNumber: e.target.value });
              }}
              className={inputClass}
            />
            <input
              aria-label="IFSC code"
              placeholder="IFSC code"
              value={bank.ifscCode}
              onChange={(e) => {
                setBank({ ...bank, ifscCode: e.target.value });
              }}
              className={inputClass}
            />
            <input
              aria-label="Bank name"
              placeholder="Bank name"
              value={bank.bankName}
              onChange={(e) => {
                setBank({ ...bank, bankName: e.target.value });
              }}
              className={inputClass}
            />
          </div>
          <button
            type="button"
            disabled={saveBank.isPending}
            onClick={() => {
              saveBank.mutate(bank);
            }}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Save bank account
          </button>
          {saveBank.isError && (
            <p className="text-xs font-semibold text-rose-600">
              {saveBank.error.message}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function EarningsView() {
  const [tab, setTab] = useState<EarningsTab>("transactions");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const summaryQuery = useQuery(franchiseEarningsQueries.summary());
  const transactionsQuery = useQuery(
    franchiseEarningsQueries.transactions({
      page,
      pageSize: PAGE_SIZE,
      search: search.trim() === "" ? undefined : search.trim(),
    })
  );
  const payoutsQuery = useQuery(
    franchiseEarningsQueries.payouts({ page, pageSize: PAGE_SIZE })
  );

  const summary = summaryQuery.data;
  const transactions = transactionsQuery.data?.items ?? [];
  const payouts = payoutsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Wallet}
        title="Earnings & Payouts"
        description="Your share of every completed job after the partner's share and our royalty. Money is held for 7 days, then you can withdraw it."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          featured
          label="Available to Withdraw"
          value={formatMoney(summary?.availableBalance)}
          badge="After 7 days"
          icon={Coins}
        />
        <StatCard
          label="Held (7-day hold)"
          value={formatMoney(summary?.heldBalance)}
          badge="Coming soon"
          icon={Clock}
          tone="amber"
        />
        <StatCard
          label="Withdrawn"
          value={formatMoney(summary?.totalWithdrawn)}
          badge={`Pending ${formatMoney(summary?.pendingWithdrawal)}`}
          icon={Banknote}
          tone="emerald"
        />
        <StatCard
          label="Gross Revenue"
          value={formatMoney(summary?.grossRevenue)}
          badge={`Royalty ${formatMoney(summary?.royaltyTotal)}`}
          icon={IndianRupee}
          tone="slate"
        />
      </div>

      {summary !== undefined && (
        <WithdrawCard
          available={summary.availableBalance}
          hasBank={summary.hasBankAccount}
        />
      )}

      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          {(
            [
              ["transactions", "Job Earnings"],
              ["payouts", "My Withdrawals"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === key
                  ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === "transactions" && (
          <div className="relative min-w-56 max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search booking # or customer…"
              className={`${inputClass} w-full pl-10`}
            />
          </div>
        )}
      </div>

      {tab === "transactions" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {transactionsQuery.isLoading && (
            <LoadingState label="Loading earnings…" />
          )}
          {!transactionsQuery.isLoading && transactions.length === 0 && (
            <EmptyState
              icon={ArrowRightLeft}
              title="No earnings yet"
              description="Each completed job shows its split here: partner share, our royalty and your earning."
            />
          )}
          {!transactionsQuery.isLoading && transactions.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-3">Booking #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Gross</th>
                    <th className="px-4 py-3">Partner</th>
                    <th className="px-4 py-3">
                      <Percent className="mr-1 inline h-3 w-3" />
                      Royalty
                    </th>
                    <th className="px-4 py-3">Your earning</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((txn) => {
                    const released =
                      txn.status !== "reversed" &&
                      new Date(txn.availableAt).getTime() <= Date.now();
                    return (
                      <tr key={txn.id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                          {txn.bookingNumber}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-700">
                          {txn.customerName}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {formatMoney(txn.grossAmount)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {formatMoney(txn.partnerShare)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          {formatMoney(txn.royalty)}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-emerald-700">
                          {formatMoney(txn.franchiseEarning)}
                        </td>
                        <td className="px-6 py-3.5 text-right text-xs font-bold">
                          {txn.status === "reversed" ? (
                            <span className="text-rose-600">Refunded</span>
                          ) : released ? (
                            <span className="text-emerald-600">Available</span>
                          ) : (
                            <span className="text-amber-600">
                              Held until{" "}
                              {new Date(txn.availableAt).toLocaleDateString(
                                "en-IN"
                              )}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={transactionsQuery.data?.page ?? page}
              totalPages={transactionsQuery.data?.totalPages ?? 1}
              pageSize={PAGE_SIZE}
              totalItems={transactionsQuery.data?.total ?? 0}
              itemsCount={transactions.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {tab === "payouts" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {payoutsQuery.isLoading && (
            <LoadingState label="Loading withdrawals…" />
          )}
          {!payoutsQuery.isLoading && payouts.length === 0 && (
            <EmptyState
              icon={Banknote}
              title="No withdrawals yet"
              description="Your withdrawal requests and the payments made to your bank will appear here."
            />
          )}
          {!payoutsQuery.isLoading && payouts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-4 py-3">Reference ID</th>
                    <th className="px-4 py-3">Requested</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payouts.map((payout) => (
                    <tr key={payout.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 font-bold text-slate-900">
                        {formatMoney(payout.amount)}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                        {payout.referenceId ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {new Date(payout.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <PayoutStatusBadge status={payout.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={payoutsQuery.data?.page ?? page}
              totalPages={payoutsQuery.data?.totalPages ?? 1}
              pageSize={PAGE_SIZE}
              totalItems={payoutsQuery.data?.total ?? 0}
              itemsCount={payouts.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
