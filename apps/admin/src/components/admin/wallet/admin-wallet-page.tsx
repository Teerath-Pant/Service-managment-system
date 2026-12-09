import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { PaymentStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";

const PAGE_SIZE = 10;

const FILTERS: { label: string; value: PaymentStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Success", value: PaymentStatus.success },
  { label: "Pending", value: PaymentStatus.pending },
  { label: "Failed", value: PaymentStatus.failed },
];

const STATUS_STYLE: Record<PaymentStatus, string> = {
  success: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  failed: "bg-red-50 text-red-600",
  refunded: "bg-slate-100 text-slate-600",
};

const when = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function AdminWalletPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<PaymentStatus | "all">("all");

  const summary = useQuery(
    rpc.adminWallet.summary.queryOptions({ refetchInterval: 10_000 }),
  );
  const { data, isLoading, isError, error } = useQuery(
    rpc.adminWallet.payments.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
      },
      refetchInterval: 10_000,
    }),
  );

  const s = summary.data;
  const cards = [
    { label: "Money in hand", value: s?.moneyInHand, note: "Received − paid to partners", main: true },
    { label: "Received from customers", value: s?.totalReceived, note: `${s?.paymentCount ?? 0} successful payments` },
    { label: "Paid to partners", value: s?.paidToPartners, note: "Sent to partner bank accounts" },
    { label: "Our commission", value: s?.commissionEarned, note: "Share of completed jobs" },
    { label: "Owed to partners", value: s?.owedToPartners, note: "Earned, not paid out yet" },
    { label: "Owed to customers", value: s?.owedToCustomers, note: "Refunds kept in customer wallets" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1f2937]">Wallet</h1>
        <p className="text-sm text-gray-500">
          Every payment customers make through the payment gateway, and where
          the money stands.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className={`rounded-xl p-5 shadow-sm ${
              card.main
                ? "bg-linear-to-br from-[#ff8c00] to-orange-500 text-white"
                : "border border-gray-100 bg-white"
            }`}
          >
            <p className={`text-sm font-medium ${card.main ? "opacity-90" : "text-gray-500"}`}>
              {card.label}
            </p>
            <p className={`mt-1 text-3xl font-extrabold ${card.main ? "" : "text-[#1f2937]"}`}>
              ₹{card.value ?? "…"}
            </p>
            <p className={`mt-1 text-[11px] ${card.main ? "opacity-90" : "text-gray-400"}`}>
              {card.note}
            </p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-[#1f2937]">
            Payment history
          </h2>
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
        </div>

        <div className="overflow-x-auto rounded-xl border border-gray-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-100 text-[10px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Booking</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Gateway reference</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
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
                    No payments yet. They appear here when customers pay
                    through the payment gateway.
                  </td>
                </tr>
              )}
              {data?.items.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-semibold text-slate-800">
                    {p.customerName}
                    <span className="block text-xs font-normal text-slate-400">
                      {p.customerEmail}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                    {p.bookingNumber}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800">₹{p.amount}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {p.gateway}
                    {p.gatewayTransactionId !== null && (
                      <span className="block font-mono text-[11px] text-slate-400">
                        {p.gatewayTransactionId}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {when(p.paidAt ?? p.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLE[p.status]}`}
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
    </div>
  );
}
