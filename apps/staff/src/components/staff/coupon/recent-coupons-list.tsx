import type { CouponOutput } from "@repo/schemas/coupon";
import { DiscountType } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Building2, Calendar, Globe, Loader2, Tag } from "lucide-react";

const getStatusBadge = (coupon: CouponOutput) => {
  const now = new Date();
  if (!coupon.isActive) {
    return (
      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
        Inactive
      </span>
    );
  }
  if (coupon.expiresAt < now) {
    return (
      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-600">
        Expired
      </span>
    );
  }
  if (coupon.startsAt > now) {
    return (
      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
        Scheduled
      </span>
    );
  }
  return (
    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
      Active
    </span>
  );
};

export function RecentCouponsList() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    rpc.coupons.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
  );
  const coupons = data?.items ?? [];

  const deactivateMutation = useMutation(
    rpc.coupons.deactivate.mutationOptions({
      meta: { successMessage: "Coupon deactivated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.coupons.key() });
      },
    }),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <th className="px-6 py-3.5">Coupon</th>
              <th className="px-6 py-3.5">Discount</th>
              <th className="px-6 py-3.5">Usage</th>
              <th className="px-6 py-3.5">Validity</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400">
                  <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                  <span className="text-xs font-medium">
                    Loading coupons...
                  </span>
                </td>
              </tr>
            )}
            {!isLoading && coupons.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-sm font-medium text-slate-400"
                >
                  No promo codes created yet.
                </td>
              </tr>
            )}
            {!isLoading &&
              coupons.map((coupon) => {
                const isGlobal = coupon.franchiseId === null;
                return (
                  <tr
                    key={coupon.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 font-mono text-xs font-extrabold text-[#e67300] ring-1 ring-orange-200/70">
                          <Tag size={12} /> {coupon.code}
                        </span>
                        {isGlobal ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                            <Globe size={10} /> Global
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-[#e67300]">
                            <Building2 size={10} /> Franchise
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {coupon.title}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-mono text-sm font-bold text-slate-800">
                        {coupon.discountType === DiscountType.percentage
                          ? `${coupon.discountValue}% OFF`
                          : `₹${Number(coupon.discountValue).toLocaleString("en-IN")} OFF`}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        Min ₹
                        {Number(coupon.minimumOrder).toLocaleString("en-IN")}
                        {coupon.maxDiscount !== null &&
                        coupon.maxDiscount !== ""
                          ? ` · Max ₹${Number(coupon.maxDiscount).toLocaleString("en-IN")}`
                          : ""}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-mono text-xs font-semibold text-slate-700">
                        {coupon.usedCount} / {coupon.usageLimit ?? "∞"} uses
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                        ₹
                        {Number(
                          coupon.totalDiscountGranted ?? "0",
                        ).toLocaleString("en-IN")}{" "}
                        discount given
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} className="text-slate-400" />
                        {coupon.expiresAt.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(coupon)}</td>
                    <td className="px-6 py-4 text-right">
                      {!isGlobal && coupon.isActive && (
                        <button
                          type="button"
                          disabled={deactivateMutation.isPending}
                          onClick={() => {
                            deactivateMutation.mutate({ id: coupon.id });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Ban size={12} /> Deactivate
                        </button>
                      )}
                      {isGlobal && (
                        <span className="text-[11px] font-semibold text-slate-400">
                          View only
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
