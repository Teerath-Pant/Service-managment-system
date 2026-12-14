import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  CreditCard,
  Loader2,
  Percent,
  RotateCcw,
  Wallet,
} from "lucide-react";
import { PaymentStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { PageHeader } from "@/components/admin/shared/page-header";
import { StatCard } from "@/components/admin/shared/stat-card";
import type { StatCardTone } from "@/components/admin/shared/stat-card";

const PAGE_SIZE = 10;

const FILTERS: { label: string; value: PaymentStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Success", value: PaymentStatus.success },
  { label: "Pending", value: PaymentStatus.pending },
  { label: "Failed", value: PaymentStatus.failed },
];

const STATUS_STYLE: Record<PaymentStatus, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  failed: "bg-rose-50 text-rose-700 border-rose-200/70",
  refunded: "bg-slate-100 text-slate-600 border-slate-200",
};

const when = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function AdminWalletPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PaymentStatus | "all">("all");

  const summary = useQuery(
    rpc.adminWallet.summary.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const { data, isLoading, isError, error } = useQuery(
    rpc.adminWallet.payments.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
      },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const s = summary.data;
  const cards: {
    label: string;
    value: string | undefined;
    note: string;
    badge: string;
    icon: typeof Wallet;
    tone: StatCardTone;
    featured?: boolean;
  }[] = [
    {
      label: "Money in Hand",
      value: s?.moneyInHand === undefined ? undefined : `₹${s.moneyInHand}`,
      note: "Received minus paid to partners",
      badge: "Net Balance",
      icon: Wallet,
      tone: "orange",
      featured: true,
    },
    {
      label: "Received from Customers",
      value: s?.totalReceived === undefined ? undefined : `₹${s.totalReceived}`,
      note: `${s?.paymentCount ?? 0} successful gateway payments`,
      badge: "Inflow",
      icon: ArrowDownLeft,
      tone: "emerald",
    },
    {
      label: "Our Commission",
      value:
        s?.commissionEarned === undefined ? undefined : `₹${s.commissionEarned}`,
      note: "Platform share of completed jobs",
      badge: "Revenue",
      icon: Percent,
      tone: "indigo",
    },
    {
      label: "Paid to Partners",
      value:
        s?.paidToPartners === undefined ? undefined : `₹${s.paidToPartners}`,
      note: "Settled to partner bank accounts",
      badge: "Payouts",
      icon: ArrowUpRight,
      tone: "blue",
    },
    {
      label: "Owed to Partners",
      value:
        s?.owedToPartners === undefined ? undefined : `₹${s.owedToPartners}`,
      note: "Earned by partners, pending payout",
      badge: "Payable",
      icon: Clock,
      tone: "amber",
    },
    {
      label: "Owed to Customers",
      value:
        s?.owedToCustomers === undefined ? undefined : `₹${s.owedToCustomers}`,
      note: "Refund balances in customer wallets",
      badge: "Wallet Credits",
      icon: RotateCcw,
      tone: "rose",
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        icon={Wallet}
        title="Platform Wallet"
        description="Gateway collections, partner settlements, commissions, and customer credit liabilities."
        badge={
          <span className="inline-flex items-center rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
            Ledger Live
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <StatCard
            key={card.label}
            label={card.label}
            value={card.value ?? "…"}
            note={card.note}
            badge={card.badge}
            icon={card.icon}
            tone={card.tone}
            featured={card.featured}
          />
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Payment History
              </h2>
              <p className="text-xs font-medium text-slate-400">
                Customer transactions processed via payment gateway
              </p>
            </div>
          </div>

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
                <th className="px-6 py-3">Customer</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Gateway Reference</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-6 py-3">Status</th>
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
                    No payments yet. They appear here when customers pay through
                    the payment gateway.
                  </td>
                </tr>
              )}
              {data?.items.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-slate-50/60">
                  <td className="px-6 py-3.5 font-semibold text-slate-800">
                    {p.customerName}
                    <span className="block text-xs font-normal text-slate-400">
                      {p.customerEmail}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                      {p.bookingNumber}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-slate-900 tabular-nums">
                    ₹{p.amount}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500">
                    <span className="font-semibold capitalize text-slate-700">
                      {p.gateway}
                    </span>
                    {p.gatewayTransactionId !== null && (
                      <span className="block font-mono text-[11px] text-slate-400">
                        {p.gatewayTransactionId}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-500">
                    {when(p.paidAt ?? p.createdAt)}
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${STATUS_STYLE[p.status]}`}
                    >
                      {p.status}
                    </span>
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
