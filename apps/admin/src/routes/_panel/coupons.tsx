import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import CreateCouponForm from "@/components/admin/coupon/create-coupon-form";
import RecentCouponsList from "@/components/admin/coupon/recent-coupons-list";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/coupons")({
  component: CouponsPage,
});

function CouponsPage() {
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Ticket}
        title="Promo Coupons"
        description="Create promotional discount codes and monitor active campaigns."
        actions={
          <button
            type="button"
            onClick={() => {
              setOpen(true);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Coupon</span>
          </button>
        }
      />

      <RecentCouponsList />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-bold text-slate-900">
              <Ticket size={18} className="text-[#ff8c00]" />
              <span>Create Coupon</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Configure promo code rules, discount limits, and validity window.
            </DialogDescription>
          </DialogHeader>

          <CreateCouponForm
            inDialog
            onCreated={() => {
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
