import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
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
    rpc.wallet.balance.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const { data, isLoading } = useQuery(
    rpc.wallet.history.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      refetchInterval: pollEvery(30_000),
    }),
  );

  const items = data?.items ?? [];

  return (
    <div className="min-h-[80vh] bg-slate-50/60 py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e67300] ring-1 ring-orange-200/70">
              <Wallet size={12} /> Premium Serve Credits
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              My Wallet
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Refunds come here. Use the balance on your next booking.
            </p>
          </div>

          <Link
            to="/booking"
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-orange-200 hover:text-[#ff8c00]"
          >
            <CalendarCheck size={14} /> View My Bookings
          </Link>
        </div>

        {/* Balance Hero + Info Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="relative overflow-hidden rounded-3xl bg-[#111820] p-6 sm:p-8 text-white shadow-xl lg:col-span-7 flex flex-col justify-between">
            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#ff8c00]/25 blur-3xl" />
            <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-orange-400/15 blur-3xl" />

            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 ring-1 ring-white/10">
                <Wallet size={14} className="text-[#ff8c00]" />
                Available balance
              </span>
              <span className="rounded-full bg-orange-500/15 px-3 py-1 text-[11px] font-semibold text-orange-300 ring-1 ring-orange-400/25">
                Service Credit Only
              </span>
            </div>

            <div className="relative my-6">
              <p className="text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-white">
                ₹{balanceQuery.data?.balance ?? "…"}
              </p>
              <p className="mt-2.5 text-xs sm:text-sm text-slate-300 max-w-md">
                This money cannot be withdrawn. It can only be used to pay for
                services.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <p className="text-xs text-slate-400">
                Automatically available during service booking
              </p>
              <Link
                to="/service"
                search={{ city: "rudrapur" }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff8c00] to-[#e67300] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-500/20 transition hover:brightness-105 active:scale-[0.98]"
              >
                Book a Service <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 flex flex-col justify-between space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              How Wallet Works
            </h2>

            <ul className="space-y-3.5">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                  <RefreshCw size={15} />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Instant Booking Refunds
                  </p>
                  <p className="text-xs text-slate-500">
                    Cancelled booking refunds are credited straight to your wallet.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                  <Sparkles size={15} />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Seamless Checkout Use
                  </p>
                  <p className="text-xs text-slate-500">
                    Apply your balance directly when confirming future home services.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 ring-1 ring-slate-200/70">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <p className="text-sm font-bold text-slate-800">
                    Full Transaction Audit
                  </p>
                  <p className="text-xs text-slate-500">
                    Track every credit, booking payment, and updated balance below.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* History Section */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                Transaction History
              </h2>
              <p className="text-xs text-slate-400">
                Recent credits and booking deductions
              </p>
            </div>
            {data !== undefined && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {data.total} {data.total === 1 ? "entry" : "entries"}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
              <Loader2 size={22} className="animate-spin text-[#ff8c00]" />
              <span className="text-xs font-medium">Loading transactions...</span>
            </div>
          )}

          {!isLoading && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                <Wallet size={22} />
              </div>
              <p className="text-sm font-bold text-slate-800">
                No wallet activity yet.
              </p>
              <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                Refunds from eligible bookings or promotional credits added by
                our team will show up here.
              </p>
            </div>
          )}

          {!isLoading && items.length > 0 && (
            <ul className="space-y-2.5">
              {items.map((t) => {
                const credit = t.type === "credit";
                return (
                  <li
                    key={t.id}
                    className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/40 p-4 transition hover:border-slate-200 hover:bg-white"
                  >
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        credit
                          ? "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100"
                          : "bg-red-50 text-red-500 ring-1 ring-red-100"
                      }`}
                    >
                      {credit ? (
                        <ArrowDownLeft size={18} />
                      ) : (
                        <ArrowUpRight size={18} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">
                          {SOURCE_LABEL[t.source]}
                        </p>
                        {t.bookingNumber !== null && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                            {t.bookingNumber}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 wrap-break-word">
                        {t.reason}
                      </p>
                      <p className="text-[11px] font-medium text-slate-400">
                        {formatWhen(t.createdAt)}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p
                        className={`text-sm sm:text-base font-extrabold tabular-nums ${
                          credit ? "text-emerald-600" : "text-red-500"
                        }`}
                      >
                        {credit ? "+" : "-"}₹{t.amount}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-400 tabular-nums">
                        Balance ₹{t.balanceAfter}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {data !== undefined && items.length > 0 && (
            <div className="pt-2">
              <Pagination
                page={data.page}
                totalPages={data.totalPages}
                pageSize={PAGE_SIZE}
                totalItems={data.total}
                itemsCount={items.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default WalletPage;
