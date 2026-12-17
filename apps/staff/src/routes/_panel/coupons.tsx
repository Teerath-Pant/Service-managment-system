import { StaffPermission } from "@repo/shared/enums";
import { Button } from "@shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@shared/components/ui/dialog";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Ticket } from "lucide-react";
import { useState } from "react";
import { CreateCouponForm } from "@/components/staff/coupon/create-coupon-form";
import { RecentCouponsList } from "@/components/staff/coupon/recent-coupons-list";
import { PageHeader } from "@/components/staff/shared/page-header";
import { StaffPermissionGuard } from "@/components/staff/shared/permission-guard";

export const Route = createFileRoute("/_panel/coupons")({
  component: CouponsPage,
});

function CouponsPage() {
  const [open, setOpen] = useState(false);

  return (
    <StaffPermissionGuard
      required={[StaffPermission.manage_coupons]}
      title="Coupons Permission Required"
      description="Your account does not currently have the Manage Coupons permission. Ask your franchise owner to enable it."
    >
      <div className="space-y-6">
        <PageHeader
          title="Discount Coupons"
          description="Create promotional codes, set order minimums, and deactivate expired campaigns."
          icon={Ticket}
          actions={
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={
                  <Button className="h-10 gap-2 rounded-xl bg-[#ff8c00] px-4 text-xs font-bold text-white shadow-sm shadow-orange-500/20 hover:bg-[#e67e00]">
                    <Plus size={16} /> Create Coupon
                  </Button>
                }
              />
              <DialogContent className="rounded-2xl bg-white p-6 sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold text-slate-900">
                    Create Promotional Coupon
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500">
                    Customers can apply this code at checkout before confirming
                    their booking.
                  </DialogDescription>
                </DialogHeader>
                <CreateCouponForm
                  onSuccess={() => {
                    setOpen(false);
                  }}
                />
              </DialogContent>
            </Dialog>
          }
        />

        <RecentCouponsList />
      </div>
    </StaffPermissionGuard>
  );
}
