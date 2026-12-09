import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownLeft, ArrowUpRight, Loader2, Wallet } from "lucide-react";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";

const PAGE_SIZE = 10;

const SOURCE_LABEL = {
  refund: "Refund",
  booking_payment: "Booking payment",
  admin_adjustment: "Added by our team",
} as const;

const formatWhen = (date: Date) =>
  date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

// Refund money lives here. It cannot be withdrawn, only spent on bookings.
const WalletPage = () => {
  const [page, setPage] = useState(1);
  const balanceQuery = useQuery(
    rpc.wallet.balance.queryOptions({ refetchInterval: 10_000 }),
  );
  const { data, isLoading } = useQuery(
    rpc.wallet.history.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      refetchInterval: 10_000,
    }),
  );

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          My Wallet
        </h2>
        <p className="text-sm font-medium text-slate-400 mt-0.5">
          Refunds come here. Use the balance on your next booking.
        </p>
      </div>

      <div className="rounded-2xl bg-linear-to-br from-[#ff8c00] to-orange-500 p-5 text-white shadow-md">
        <div className="flex items-center gap-2 text-sm font-semibold opacity-90">
          <Wallet size={16} /> Available balance
        </div>
        <p className="mt-1 text-4xl font-extrabold">
          ₹{balanceQuery.data?.balance ?? "…"}
        </p>
        <p className="mt-2 text-[11px] font-medium opacity-90">
          This money cannot be withdrawn. It can only be used to pay for
          services.
        </p>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-700">History</h3>

        {isLoading && (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}

        {data?.items.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
            No wallet activity yet.
          </p>
        )}

        <ul className="space-y-2">
          {data?.items.map((t) => {
            const credit = t.type === "credit";
            return (
              <li
                key={t.id}
                className="flex items-start gap-3 rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm"
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    credit
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {credit ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800 wrap-break-word">
                    {SOURCE_LABEL[t.source]}
                    {t.bookingNumber !== null && (
                      <span className="ml-2 text-[11px] font-semibold text-slate-400">
                        {t.bookingNumber}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 wrap-break-word">
                    {t.reason}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatWhen(t.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-extrabold ${credit ? "text-emerald-600" : "text-red-500"}`}
                  >
                    {credit ? "+" : "-"}₹{t.amount}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Balance ₹{t.balanceAfter}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>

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
};

export default WalletPage;
