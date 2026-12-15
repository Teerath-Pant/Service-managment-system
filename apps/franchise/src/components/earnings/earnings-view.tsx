import { PaymentStatus, PayoutStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRightLeft,
  Banknote,
  Coins,
  IndianRupee,
  Percent,
  Search,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { franchiseEarningsQueries } from "@/apis/earnings.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import {
  PaymentStatusBadge,
  PayoutStatusBadge,
} from "@/components/shared/status-badges";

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

export function EarningsView() {
  const [tab, setTab] = useState<EarningsTab>("transactions");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | "all">(
    "all",
  );
  const [payoutStatus, setPayoutStatus] = useState<PayoutStatus | "all">("all");

  const summaryQuery = useQuery(franchiseEarningsQueries.summary());
  const transactionsQuery = useQuery(
    franchiseEarningsQueries.transactions({
      page,
      pageSize: PAGE_SIZE,
      search: search.trim() === "" ? undefined : search.trim(),
      paymentStatus,
    }),
  );
  const payoutsQuery = useQuery(
    franchiseEarningsQueries.payouts({
      page,
      pageSize: PAGE_SIZE,
      search: search.trim() === "" ? undefined : search.trim(),
      status: payoutStatus,
    }),
  );

  const summary = summaryQuery.data;
  const transactions = transactionsQuery.data?.items ?? [];
  const payouts = payoutsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Wallet}
        title="Earnings & Commission"
        description="Monitor franchise revenue, company commission, partner payouts, transactions, and payment status."
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          featured
          label="Gross Revenue"
          value={formatMoney(summary?.grossRevenue)}
          badge="Collections"
          icon={IndianRupee}
        />
        <StatCard
          label="Company Commission"
          value={formatMoney(summary?.companyCommission)}
          badge="Platform Fee"
          icon={Percent}
          tone="slate"
        />
        <StatCard
          label="Franchise Earnings"
          value={formatMoney(summary?.franchiseEarnings)}
          badge="Net Share"
          icon={Coins}
          tone="emerald"
        />
        <StatCard
          label="Partner Payouts"
          value={formatMoney(summary?.partnerPayoutsTotal)}
          badge="Disbursed"
          icon={Banknote}
          tone="blue"
        />
      </div>

      {/* Tabs + Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={() => {
              setTab("transactions");
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === "transactions"
                ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Transactions &amp; Payment Status
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("payouts");
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === "payouts"
                ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Partner Payouts
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                tab === "transactions"
                  ? "Search booking #, customer, or partner…"
                  : "Search partner name or payout reference…"
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          {tab === "transactions" ? (
            <select
              aria-label="Filter by payment status"
              value={paymentStatus}
              onChange={(e) => {
                const matched = PaymentStatus.values.find(
                  (v) => v === e.target.value,
                );
                setPaymentStatus(matched ?? "all");
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="all">All Payment Statuses</option>
              {PaymentStatus.values.map((st) => (
                <option key={st} value={st}>
                  {st.toUpperCase()}
                </option>
              ))}
            </select>
          ) : (
            <select
              aria-label="Filter by payout status"
              value={payoutStatus}
              onChange={(e) => {
                const matched = PayoutStatus.values.find(
                  (v) => v === e.target.value,
                );
                setPayoutStatus(matched ?? "all");
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="all">All Payout Statuses</option>
              {PayoutStatus.values.map((st) => (
                <option key={st} value={st}>
                  {st.toUpperCase()}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      {tab === "transactions" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {transactionsQuery.isLoading && (
            <LoadingState label="Loading transactions…" />
          )}

          {!transactionsQuery.isLoading && transactions.length === 0 && (
            <EmptyState
              icon={ArrowRightLeft}
              title="No Transactions Found"
              description="Booking payments, commission splits, and payment statuses will populate here once connected to the backend finance API."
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
                    <th className="px-4 py-3">Company Comm.</th>
                    <th className="px-4 py-3">Franchise</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-6 py-3 text-right">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((txn) => (
                    <tr key={txn.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                        {txn.bookingNumber}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-700">
                        {txn.customerName}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{txn.grossAmount}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        ₹{txn.companyCommission}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-emerald-700">
                        ₹{txn.franchiseEarning}
                      </td>
                      <td className="px-4 py-3.5 text-xs uppercase text-slate-500">
                        {txn.paymentMethod}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <PaymentStatusBadge status={txn.paymentStatus} />
                      </td>
                    </tr>
                  ))}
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

      {/* Partner Payouts Table */}
      {tab === "payouts" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {payoutsQuery.isLoading && (
            <LoadingState label="Loading partner payouts…" />
          )}

          {!payoutsQuery.isLoading && payouts.length === 0 && (
            <EmptyState
              icon={Banknote}
              title="No Partner Payouts Found"
              description="Partner payout requests and completed disbursements in your territory will appear here."
            />
          )}

          {!payoutsQuery.isLoading && payouts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-3">Partner</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Reference ID</th>
                    <th className="px-4 py-3">Requested</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payouts.map((payout) => (
                    <tr key={payout.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <p className="font-bold text-slate-800">
                          {payout.partnerName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {payout.partnerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        ₹{payout.amount}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                        {payout.referenceId ?? "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {new Date(payout.requestedAt).toLocaleDateString(
                          "en-IN",
                        )}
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
