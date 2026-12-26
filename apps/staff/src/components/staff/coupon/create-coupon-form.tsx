import { createCouponSchema } from "@repo/schemas/coupon";
import { DiscountType } from "@repo/shared/enums";
import { Button } from "@shared/components/ui/button";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { z } from "zod";
import { ErrorText, inputClass } from "@/components/staff/shared/form-controls";

const couponFormSchema = z.object({
  code: z.string().trim().min(1, "Coupon code is required").toUpperCase(),
  title: z.string().trim().min(1, "Title is required"),
  discountType: z.enum(DiscountType.values),
  discountValue: z.string().trim().min(1, "Discount value is required"),
  maxDiscount: z.string().optional(),
  minimumOrder: z.string().optional(),
  usageLimit: z.string().optional(),
  startsAt: z.string().min(1, "Start date is required"),
  expiresAt: z.string().min(1, "Expiry date is required"),
});

type CouponFormState = z.infer<typeof couponFormSchema>;

const initialForm = (): CouponFormState => {
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    code: "",
    title: "",
    discountType: DiscountType.percentage,
    discountValue: "",
    maxDiscount: "",
    minimumOrder: "",
    usageLimit: "",
    startsAt: now.toISOString().slice(0, 16),
    expiresAt: nextMonth.toISOString().slice(0, 16),
  };
};

export function CreateCouponForm({ onSuccess }: { onSuccess: () => void }) {
  const [form, setForm] = useState<CouponFormState>(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const createMutation = useMutation(
    rpc.coupons.create.mutationOptions({
      meta: { successMessage: "Coupon created" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.coupons.key() });
        setForm(initialForm());
        onSuccess();
      },
    }),
  );

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formParsed = couponFormSchema.safeParse(form);
    if (!formParsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of formParsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    const payloadCandidate = {
      code: formParsed.data.code,
      title: formParsed.data.title,
      discountType: formParsed.data.discountType,
      discountValue: formParsed.data.discountValue,
      maxDiscount: formParsed.data.maxDiscount?.trim()
        ? formParsed.data.maxDiscount.trim()
        : undefined,
      minimumOrder: formParsed.data.minimumOrder?.trim()
        ? formParsed.data.minimumOrder.trim()
        : undefined,
      usageLimit: formParsed.data.usageLimit?.trim()
        ? Number(formParsed.data.usageLimit)
        : undefined,
      startsAt: new Date(formParsed.data.startsAt),
      expiresAt: new Date(formParsed.data.expiresAt),
      isActive: true,
    };

    const fullParsed = createCouponSchema.safeParse(payloadCandidate);
    if (!fullParsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of fullParsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    if (fullParsed.data.expiresAt <= fullParsed.data.startsAt) {
      setErrors({ expiresAt: "Expiry date must be after start date" });
      return;
    }

    setErrors({});
    createMutation.mutate(payloadCandidate);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-code"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Coupon Code
          </label>
          <input
            id="staff-coupon-code"
            type="text"
            value={form.code}
            onChange={(e) => {
              setForm((prev) => ({
                ...prev,
                code: e.target.value.toUpperCase(),
              }));
            }}
            placeholder="WELCOME20"
            className={`${inputClass} font-mono uppercase`}
          />
          <ErrorText message={errors.code} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-type"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Discount Type
          </label>
          <select
            id="staff-coupon-type"
            value={form.discountType}
            onChange={(e) => {
              const val = e.target.value as DiscountType;
              setForm((prev) => ({ ...prev, discountType: val }));
            }}
            className={inputClass}
          >
            <option value={DiscountType.percentage}>Percentage (%)</option>
            <option value={DiscountType.fixed}>Fixed Amount (₹)</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="staff-coupon-title"
          className="text-xs font-bold uppercase tracking-wider text-slate-400"
        >
          Title / Description
        </label>
        <input
          id="staff-coupon-title"
          type="text"
          value={form.title}
          onChange={(e) => {
            setForm((prev) => ({ ...prev, title: e.target.value }));
          }}
          placeholder="20% off on first home cleaning"
          className={inputClass}
        />
        <ErrorText message={errors.title} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-val"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Discount Value
          </label>
          <input
            id="staff-coupon-val"
            type="text"
            value={form.discountValue}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, discountValue: e.target.value }));
            }}
            placeholder={
              form.discountType === DiscountType.percentage ? "20" : "250"
            }
            className={inputClass}
          />
          <ErrorText message={errors.discountValue} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-max"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Max Discount (₹)
          </label>
          <input
            id="staff-coupon-max"
            type="text"
            value={form.maxDiscount ?? ""}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, maxDiscount: e.target.value }));
            }}
            placeholder="Optional"
            className={inputClass}
          />
          <ErrorText message={errors.maxDiscount} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-min"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Min Order (₹)
          </label>
          <input
            id="staff-coupon-min"
            type="text"
            value={form.minimumOrder ?? ""}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, minimumOrder: e.target.value }));
            }}
            placeholder="Optional"
            className={inputClass}
          />
          <ErrorText message={errors.minimumOrder} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-limit"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Usage Limit
          </label>
          <input
            id="staff-coupon-limit"
            type="number"
            min={1}
            value={form.usageLimit ?? ""}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, usageLimit: e.target.value }));
            }}
            placeholder="Unlimited"
            className={inputClass}
          />
          <ErrorText message={errors.usageLimit} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-starts"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Starts At
          </label>
          <input
            id="staff-coupon-starts"
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, startsAt: e.target.value }));
            }}
            className={inputClass}
          />
          <ErrorText message={errors.startsAt} />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="staff-coupon-expires"
            className="text-xs font-bold uppercase tracking-wider text-slate-400"
          >
            Expires At
          </label>
          <input
            id="staff-coupon-expires"
            type="datetime-local"
            value={form.expiresAt}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, expiresAt: e.target.value }));
            }}
            className={inputClass}
          />
          <ErrorText message={errors.expiresAt} />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <Button
          type="submit"
          disabled={createMutation.isPending}
          className="h-10 gap-1.5 rounded-xl bg-[#2B49F8] px-5 text-xs font-bold text-white hover:bg-[#1E37D4]"
        >
          <Plus size={14} />
          {createMutation.isPending ? "Creating..." : "Create Coupon"}
        </Button>
      </div>
    </form>
  );
}
