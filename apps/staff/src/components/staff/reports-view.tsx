import { EarningsStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  Coins,
  IndianRupee,
  Loader2,
  Percent,
  Search,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/staff/shared/page-header";
import { StatCard } from "@/components/staff/shared/stat-card";

const PAGE_SIZE = 10;

function formatMoney(value: string | number | undefined): string {
  if (value === undefined || value === "") {
    return "—";
  }
  const numeric = Number(value);
  if (Number.isNaN(numeric)) {
    return String(value);
  }
  return `₹${numeric.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

const EARNING_BADGE: Record<EarningsStatus, { label: string; style: string }> = {
  pending: {
    label: "On Hold",
    style: "bg-amber-50 text-amber-700 border-amber-200/70",
  },
  settled: {
    label: "Settled",
    style: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  },
  reversed: {
    label: "Reversed",
    style: "bg-rose-50 text-rose-700 border-rose-200/70",
  },
};

export function StaffReportsView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const statsQuery = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );

  const walletSummaryQuery = useQuery(
    rpc.franchiseWallet.summary.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );

  const transactionsQuery = useQuery(
    rpc.franchiseWallet.transactions.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(search.trim() === "" ? {} : { search: search.trim() }),
      },
      refetchInterval: pollEvery(30_000),
    }),
  );

  // Sample up to 100 recent jobs to build top partner breakdown cleanly.
  const leaderboardQuery = useQuery(
    rpc.franchiseWallet.transactions.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );

  const topPartners = useMemo(() => {
    const map = new Map<
      string,
      { name: string; jobs: number; gross: number; partnerShare: number }
    >();
    for (const tx of leaderboardQuery.data?.items ?? []) {
      if (tx.status === EarningsStatus.reversed || tx.partnerName === null) {
        continue;
      }
      const existing = map.get(tx.partnerName) ?? {
        name: tx.partnerName,
        jobs: 0,
        gross: 0,
        partnerShare: 0,
      };
      existing.jobs += 1;
      existing.gross += Number(tx.grossAmount);
      existing.partnerShare += Number(tx.partnerShare);
      map.set(tx.partnerName, existing);
    }
    return [...map.values()].toSorted((a, b) => b.gross - a.gross).slice(0, 6);
  }, [leaderboardQuery.data]);

  const stats = statsQuery.data;
  const summary = walletSummaryQuery.data;
  const txItems = transactionsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={BarChart3}
        title="Franchise Reports"
        description="Read-only analytics across bookings, revenue splits, and top-performing partners. Bank & withdrawal actions remain owner-only."
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            Read-Only
          </span>
        }
      />

      {/* Revenue & Split Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          featured
          label="Gross Revenue"
          value={formatMoney(summary?.grossRevenue)}
          badge="Total Jobs"
          icon={IndianRupee}
          tone="orange"
        />
        <StatCard
          label="Franchise Net"
          value={formatMoney(summary?.totalEarned)}
          badge="After Royalty"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          label="Partner Share"
          value={formatMoney(summary?.partnerShareTotal)}
          badge="Field Workers"
          icon={Coins}
          tone="blue"
        />
        <StatCard
          label="Platform Royalty"
          value={formatMoney(summary?.royaltyTotal)}
          badge="Company Fee"
          icon={Percent}
          tone="indigo"
        />
      </div>

      {/* Booking Counts Strip */}
      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:grid-cols-5">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Pending Dispatch
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {stats?.pendingBookings ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Active Jobs
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {stats?.activeBookings ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Completed Jobs
          </p>
          <p className="mt-1 text-xl font-extrabold text-emerald-600">
            {stats?.completedBookings ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Approved Partners
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {stats?.totalApprovedPartners ?? "—"}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Customers
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {stats?.totalCustomers ?? "—"}
          </p>
        </div>
      </div>

      {/* Top Partners */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Briefcase className="h-4.5 w-4.5 text-[#ff8c00]" />
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Top Partners (Recent Completed Jobs)
              </h2>
              <p className="text-xs text-slate-400">
                Ranked by gross booking value across the last 100 settled/held
                jobs
              </p>
            </div>
          </div>
        </div>
        {leaderboardQuery.isLoading && (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-[#ff8c00]" />
          </div>
        )}
        {!leaderboardQuery.isLoading && topPartners.length === 0 && (
          <div className="py-10 text-center text-xs font-medium text-slate-400">
            No completed job earnings recorded yet.
          </div>
        )}
        {!leaderboardQuery.isLoading && topPartners.length > 0 && (
          <div className="divide-y divide-slate-100">
            {topPartners.map((partner, index) => (
              <div
                key={partner.name}
                className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-xs font-extrabold text-[#e67300]">
                    #{index + 1}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {partner.name}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <CheckCircle2 size={11} className="text-emerald-600" />
                      {partner.jobs} {partner.jobs === 1 ? "job" : "jobs"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-extrabold text-slate-900 tabular-nums">
                    {formatMoney(partner.gross)}
                  </p>
                  <p className="text-[11px] text-slate-400 tabular-nums">
                    Partner earned {formatMoney(partner.partnerShare)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Split Ledger */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Completed Job Revenue Ledger
            </h2>
            <p className="text-xs text-slate-400">
              Per-booking breakdown of gross total, partner share, royalty, and
              franchise earning
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search booking, customer, partner…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {transactionsQuery.isLoading && (
          <div className="flex justify-center py-12 text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-[#ff8c00]" />
          </div>
        )}
        {!transactionsQuery.isLoading && txItems.length === 0 && (
          <div className="py-12 text-center text-xs font-medium text-slate-400">
            No matching revenue records found.
          </div>
        )}
        {!transactionsQuery.isLoading && txItems.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3">Booking</th>
                  <th className="px-4 py-3">Customer / Partner</th>
                  <th className="px-4 py-3">Gross</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Royalty</th>
                  <th className="px-4 py-3">Franchise Net</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {txItems.map((tx) => {
                  const badge = EARNING_BADGE[tx.status];
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                        {tx.bookingNumber}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs font-bold text-slate-800">
                          {tx.customerName}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Partner: {tx.partnerName ?? "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-slate-700 tabular-nums">
                        {formatMoney(tx.grossAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {formatMoney(tx.partnerShare)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {formatMoney(tx.royalty)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-extrabold text-emerald-700 tabular-nums">
                        {formatMoney(tx.franchiseEarning)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {transactionsQuery.data !== undefined && txItems.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={transactionsQuery.data.page}
              totalPages={transactionsQuery.data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={transactionsQuery.data.total}
              itemsCount={txItems.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
