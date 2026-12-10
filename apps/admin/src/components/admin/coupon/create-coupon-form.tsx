import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import { DiscountType } from "@repo/shared/enums";
import { AlertCircle, TicketPlus } from "lucide-react";

const PRICE_REGEX = /^\d+(?<decimals>\.\d{1,2})?$/u;

const couponFormSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters").max(20),
  title: z.string().min(2, "Title is required"),
  discountType: z.enum(DiscountType.values),
  discountValue: z
    .string()
    .refine(
      (v) => PRICE_REGEX.test(v) && Number(v) > 0,
      "Enter a valid discount value",
    ),
  maxDiscount: z
    .string()
    .refine(
      (v) => v === "" || (PRICE_REGEX.test(v) && Number(v) >= 0),
      "Enter a valid amount",
    ),
  minimumOrder: z
    .string()
    .refine(
      (v) => v === "" || (PRICE_REGEX.test(v) && Number(v) >= 0),
      "Enter a valid amount",
    ),
  usageLimit: z
    .string()
    .refine(
      (v) => v === "" || (/^\d+$/u.test(v) && Number(v) >= 1),
      "Enter a valid limit",
    ),
  startsAt: z.string().min(1, "Start date is required"),
  expiresAt: z.string().min(1, "Expiry date is required"),
  isActive: z.boolean(),
});

const emptyState = {
  code: "",
  title: "",
  discountType: DiscountType.values[0],
  discountValue: "",
  maxDiscount: "",
  minimumOrder: "",
  usageLimit: "",
  startsAt: "",
  expiresAt: "",
  isActive: true,
};

type CreateCouponFormProps = {
  inDialog?: boolean;
  onCreated?: () => void;
};

const CreateCouponForm = ({
  inDialog = false,
  onCreated,
}: CreateCouponFormProps) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<{
    code: string;
    title: string;
    discountType: (typeof DiscountType.values)[number];
    discountValue: string;
    maxDiscount: string;
    minimumOrder: string;
    usageLimit: string;
    startsAt: string;
    expiresAt: string;
    isActive: boolean;
  }>(emptyState);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const createMutation = useMutation(
    rpc.coupons.create.mutationOptions({
      meta: { successMessage: "Coupon created!" },
      onSuccess: async () => {
        setForm(emptyState);
        await queryClient.invalidateQueries({
          queryKey: rpc.coupons.list.key(),
        });
        onCreated?.();
      },
    }),
  );

  const setField = (key: keyof typeof form, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = couponFormSchema.safeParse(form);
    if (!result.success) {
      const errObj: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errObj[String(issue.path[0])] = issue.message;
      }
      setErrors(errObj);
      return;
    }

    const startsAt = new Date(result.data.startsAt);
    const expiresAt = new Date(result.data.expiresAt);
    if (expiresAt <= startsAt) {
      setErrors({ expiresAt: "Expiry must be after start date" });
      return;
    }

    createMutation.mutate({
      code: result.data.code.trim().toUpperCase(),
      title: result.data.title.trim(),
      discountType: result.data.discountType,
      discountValue: result.data.discountValue,
      maxDiscount:
        result.data.maxDiscount === "" ? undefined : result.data.maxDiscount,
      minimumOrder:
        result.data.minimumOrder === "" ? undefined : result.data.minimumOrder,
      usageLimit:
        result.data.usageLimit === ""
          ? undefined
          : Number(result.data.usageLimit),
      startsAt,
      expiresAt,
      isActive: result.data.isActive,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={
        inDialog
          ? "space-y-4 pt-1"
          : "relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-4"
      }
    >
      {!inDialog && (
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
            <TicketPlus size={18} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Create Coupon</h3>
            <p className="text-xs font-medium text-slate-400">
              Configure promo rules &amp; validity window
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Coupon Code" error={errors.code}>
          <input
            value={form.code}
            onChange={(e) => {
              setField("code", e.target.value.toUpperCase());
            }}
            placeholder="e.g. SAVE20"
            className={`${inputClass(!!errors.code)} font-mono uppercase`}
          />
        </Field>
        <Field label="Title" error={errors.title}>
          <input
            value={form.title}
            onChange={(e) => {
              setField("title", e.target.value);
            }}
            placeholder="e.g. Flat 20% off"
            className={inputClass(!!errors.title)}
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Discount Type">
          <select
            value={form.discountType}
            onChange={(e) => {
              setField("discountType", e.target.value);
            }}
            className={inputClass(false)}
          >
            {DiscountType.values.map((v) => (
              <option key={v} value={v}>
                {v === "percentage" ? "Percentage (%)" : "Fixed Amount (₹)"}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={
            form.discountType === "percentage" ? "Discount %" : "Discount ₹"
          }
          error={errors.discountValue}
        >
          <input
            value={form.discountValue}
            onChange={(e) => {
              setField("discountValue", e.target.value);
            }}
            placeholder={form.discountType === "percentage" ? "20" : "100"}
            className={inputClass(!!errors.discountValue)}
          />
        </Field>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Max Discount Cap" error={errors.maxDiscount}>
          <input
            value={form.maxDiscount}
            onChange={(e) => {
              setField("maxDiscount", e.target.value);
            }}
            placeholder="Optional (e.g. 200)"
            className={inputClass(!!errors.maxDiscount)}
          />
        </Field>
        <Field label="Minimum Order" error={errors.minimumOrder}>
          <input
            value={form.minimumOrder}
            onChange={(e) => {
              setField("minimumOrder", e.target.value);
            }}
            placeholder="Optional (e.g. 500)"
            className={inputClass(!!errors.minimumOrder)}
          />
        </Field>
      </div>

      <Field label="Usage Limit" error={errors.usageLimit}>
        <input
          value={form.usageLimit}
          onChange={(e) => {
            setField("usageLimit", e.target.value);
          }}
          placeholder="Leave empty for unlimited"
          className={inputClass(!!errors.usageLimit)}
        />
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Starts At" error={errors.startsAt}>
          <input
            type="datetime-local"
            value={form.startsAt}
            onChange={(e) => {
              setField("startsAt", e.target.value);
            }}
            className={inputClass(!!errors.startsAt)}
          />
        </Field>
        <Field label="Expires At" error={errors.expiresAt}>
          <input
            type="datetime-local"
            value={form.expiresAt}
            onChange={(e) => {
              setField("expiresAt", e.target.value);
            }}
            className={inputClass(!!errors.expiresAt)}
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold text-slate-700">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => {
            setField("isActive", e.target.checked);
          }}
          className="h-4 w-4 accent-[#ff8c00]"
        />
        Activate coupon immediately
      </label>

      {createMutation.isError && (
        <p className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
          <AlertCircle size={13} /> {createMutation.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={createMutation.isPending}
        className="w-full rounded-xl bg-[#ff8c00] py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50"
      >
        {createMutation.isPending ? "Creating…" : "Create Coupon"}
      </button>
    </form>
  );
};

const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/60 px-3 py-2.5 rounded-xl border focus:bg-white focus:outline-none transition-all ${
    hasError
      ? "border-rose-300 focus:border-rose-500"
      : "border-slate-200 focus:border-[#ff8c00]"
  }`;

const Field = ({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </label>
    {children}
    {error !== undefined && (
      <p className="mt-1 flex items-center gap-1 text-xs font-medium text-rose-500">
        <AlertCircle size={12} /> {error}
      </p>
    )}
  </div>
);

export default CreateCouponForm;
