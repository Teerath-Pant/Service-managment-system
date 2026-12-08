import { useMutation } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Ticket, Power } from "lucide-react";
import type { CreatedCoupon } from "@/components/admin/coupon/create-coupon-form";

interface RecentCouponsListProps {
  coupons: CreatedCoupon[];
  onDeactivated: (id: string) => void;
}

const RecentCouponsList = ({
  coupons,
  onDeactivated,
}: RecentCouponsListProps) => {
  const deactivateMutation = useMutation(
    rpc.coupons.deactivate.mutationOptions({
      meta: { successMessage: "Coupon deactivated" },
      onSuccess: (data) => {
        onDeactivated(data.id);
      },
    }),
  );

  if (coupons.length === 0) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
        <Ticket size={24} className="mx-auto text-slate-300 mb-2" />
        <p className="text-xs text-slate-400">
          Coupons you create in this session will appear here.
          <br />
          <span className="text-slate-300">
            (No backend list endpoint exists yet to show older coupons.)
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-3">
      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-3">
        <Ticket size={16} className="text-[#ff8f00]" /> Created This Session
      </h3>

      {coupons.map((coupon) => (
        <div
          key={coupon.id}
          className="flex items-center justify-between bg-slate-50/50 border border-slate-100 rounded-xl p-3"
        >
          <div>
            <p className="text-sm font-bold text-slate-800 font-mono">
              {coupon.code}
            </p>
            <p className="text-xs text-slate-500">{coupon.title}</p>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                coupon.isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-slate-100 text-slate-500 border-slate-200"
              }`}
            >
              {coupon.isActive ? "Active" : "Deactivated"}
            </span>
            {coupon.isActive && (
              <button
                onClick={() => {
                  deactivateMutation.mutate({ id: coupon.id });
                }}
                disabled={deactivateMutation.isPending}
                className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition"
                title="Deactivate"
              >
                <Power size={14} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentCouponsList;
