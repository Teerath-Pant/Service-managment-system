import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import CreateCouponForm from "@/components/admin/coupon/create-coupon-form";
import type { CreatedCoupon } from "@/components/admin/coupon/create-coupon-form";
import RecentCouponsList from "@/components/admin/coupon/recent-coupons-list";

export const Route = createFileRoute("/_panel/coupons")({
  component: CouponsPage,
});

function CouponsPage() {
  const [coupons, setCoupons] = useState<CreatedCoupon[]>([]);

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Coupons</h1>

      <CreateCouponForm
        onCreated={(c) => {
          setCoupons((prev) => [c, ...prev]);
        }}
      />

      <RecentCouponsList
        coupons={coupons}
        onDeactivated={(id) => {
          setCoupons((prev) =>
            prev.map((c) => (c.id === id ? { ...c, isActive: false } : c)),
          );
        }}
      />
    </div>
  );
}
