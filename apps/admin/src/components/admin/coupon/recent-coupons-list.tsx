import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import {
  BadgeIndianRupee,
  Calendar,
  Loader2,
  Percent,
  Power,
  Ticket,
  Users,
} from "lucide-react";

const PAGE_SIZE = 8;

const formatShortDate = (date: Date) =>
  date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const RecentCouponsList = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery(
    rpc.coupons.list.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
    }),
  );

  const deactivateMutation = useMutation(
    rpc.coupons.deactivate.mutationOptions({
      meta: { successMessage: "Coupon deactivated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.coupons.list.key(),
        });
      },
    }),
  );

  const [nowMs] = useState(() => Date.now());

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
            <Ticket size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">
                All Coupons
              </h3>
              {data !== undefined && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  {data.total} total
                </span>
              )}
            </div>
            <p className="text-xs font-medium text-slate-400">
              Active and historical promotional codes from the database
            </p>
          </div>
        </div>
      </div>

      <div className="p-5 space-y-3">
        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
            <Loader2 size={20} className="animate-spin text-slate-300" />
            <span className="text-xs font-medium">Loading coupons…</span>
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error.message}
          </div>
        )}

        {!isLoading && data?.items.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
            <Ticket size={26} className="stroke-[1.5]" />
            <p className="text-xs font-bold">No coupons created yet.</p>
          </div>
        )}

        {data?.items.map((coupon) => {
          const isExpired = coupon.expiresAt.getTime() < nowMs;
          const isScheduled = coupon.startsAt.getTime() > nowMs;
          const isPercentage = coupon.discountType === "percentage";
          const Icon = isPercentage ? Percent : BadgeIndianRupee;

          let statusBadge = {
            label: "Active",
            cls: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
          };
          if (!coupon.isActive) {
            statusBadge = {
              label: "Deactivated",
              cls: "bg-slate-100 text-slate-500 border-slate-200",
            };
          } else if (isExpired) {
            statusBadge = {
              label: "Expired",
              cls: "bg-rose-50 text-rose-700 border-rose-200/80",
            };
          } else if (isScheduled) {
            statusBadge = {
              label: "Scheduled",
              cls: "bg-blue-50 text-blue-700 border-blue-200/80",
            };
          }

          return (
            <div
              key={coupon.id}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 transition-all hover:border-orange-200/80 hover:bg-white hover:shadow-xs"
            >
              <Ticket
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-4 -right-4 h-20 w-20 -rotate-12 text-orange-500/[0.05] transition-transform duration-300 group-hover:scale-105"
              />
              <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-dashed border-orange-300 bg-orange-50 px-2.5 py-0.5 font-mono text-xs font-extrabold tracking-wide text-[#d96b00]">
                        {coupon.code}
                      </span>
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-white">
                        {isPercentage
                          ? `${coupon.discountValue}% OFF`
                          : `₹${coupon.discountValue} OFF`}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusBadge.cls}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-slate-800">
                      {coupon.title}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">
                      <span>Min order: ₹{coupon.minimumOrder}</span>
                      {coupon.maxDiscount !== null && (
                        <span>Max cap: ₹{coupon.maxDiscount}</span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3 text-slate-400" />
                        Used {coupon.usedCount}
                        {coupon.usageLimit === null
                          ? " (unlimited)"
                          : ` / ${coupon.usageLimit}`}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        {formatShortDate(coupon.startsAt)} –{" "}
                        {formatShortDate(coupon.expiresAt)}
                      </span>
                    </div>
                  </div>
                </div>

                {coupon.isActive && (
                  <button
                    type="button"
                    onClick={() => {
                      deactivateMutation.mutate({ id: coupon.id });
                    }}
                    disabled={deactivateMutation.isPending}
                    className="inline-flex shrink-0 self-start items-center gap-1 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50 sm:self-center"
                    title="Deactivate coupon"
                  >
                    <Power size={13} />
                    <span>Deactivate</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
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
  );
};

export default RecentCouponsList;
