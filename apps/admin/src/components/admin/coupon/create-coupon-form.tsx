import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { z } from "zod";
import { DiscountType } from "@repo/shared/enums";
import { AlertCircle, TicketPlus } from "lucide-react";

// const couponFormSchema = z.object({
//   code: z.string().min(3, "Code must be at least 3 characters").max(20),
//   title: z.string().min(2, "Title is required"),
//   discountType: z.enum(DiscountType.values),
//   discountValue: z
//     .string()
//     .refine(
//       (v) => /^\d+(\.\d{1,2})?$/u.test(v) && Number(v) > 0,
//       "Enter a valid discount value",
//     ),
//   maxDiscount: z
//     .string()
//     .refine(
//       (v) => v === "" || (/^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0),
//       "Enter a valid amount",
//     ),
//   minimumOrder: z
//     .string()
//     .refine(
//       (v) => v === "" || (/^\d+(\.\d{1,2})?$/u.test(v) && Number(v) >= 0),
//       "Enter a valid amount",
//     ),
//   usageLimit: z
//     .string()
//     .refine(
//       (v) => v === "" || (/^\d+$/u.test(v) && Number(v) >= 1),
//       "Enter a valid limit",
//     ),
//   startsAt: z.string().min(1, "Start date is required"),
//   expiresAt: z.string().min(1, "Expiry date is required"),
//   isActive: z.boolean(),
// });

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

export interface CreatedCoupon {
  id: string;
  code: string;
  title: string;
  isActive: boolean;
}

interface CreateCouponFormProps {
  onCreated: (coupon: CreatedCoupon) => void;
}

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

const CreateCouponForm = ({ onCreated }: CreateCouponFormProps) => {
  //   const [form, setForm] = useState(emptyState);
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
      onSuccess: (data) => {
        onCreated({
          id: data.id,
          code: data.code,
          title: data.title,
          isActive: data.isActive,
        });
        setForm(emptyState);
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
      className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4"
    >
      <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 border-b border-slate-50 pb-3">
        <TicketPlus size={18} className="text-[#ff8f00]" /> Create Coupon
      </h3>

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Coupon Code" error={errors.code}>
          <input
            value={form.code}
            onChange={(e) => {
              setField("code", e.target.value.toUpperCase());
            }}
            placeholder="e.g. SAVE20"
            className={inputClass(!!errors.code)}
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

      <div className="grid sm:grid-cols-2 gap-3">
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
            className={inputClass(!!errors.discountValue)}
          />
        </Field>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="Max Discount Cap (optional)" error={errors.maxDiscount}>
          <input
            value={form.maxDiscount}
            onChange={(e) => {
              setField("maxDiscount", e.target.value);
            }}
            placeholder="e.g. 200"
            className={inputClass(!!errors.maxDiscount)}
          />
        </Field>
        <Field
          label="Minimum Order Amount (optional)"
          error={errors.minimumOrder}
        >
          <input
            value={form.minimumOrder}
            onChange={(e) => {
              setField("minimumOrder", e.target.value);
            }}
            placeholder="e.g. 500"
            className={inputClass(!!errors.minimumOrder)}
          />
        </Field>
      </div>

      <Field label="Usage Limit (optional)" error={errors.usageLimit}>
        <input
          value={form.usageLimit}
          onChange={(e) => {
            setField("usageLimit", e.target.value);
          }}
          placeholder="Leave empty for unlimited"
          className={inputClass(!!errors.usageLimit)}
        />
      </Field>

      <div className="grid sm:grid-cols-2 gap-3">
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

      <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => {
            setField("isActive", e.target.checked);
          }}
        />
        Active immediately
      </label>

      {createMutation.isError && (
        <p className="text-red-600 text-xs font-medium flex items-center gap-1">
          <AlertCircle size={12} /> {createMutation.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={createMutation.isPending}
        className="w-full bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
      >
        {createMutation.isPending ? "Creating..." : "Create Coupon"}
      </button>
    </form>
  );
};

const inputClass = (hasError: boolean) =>
  `w-full text-sm font-medium text-slate-800 bg-slate-50/50 px-3 py-2.5 rounded-xl border focus:outline-none transition-all ${
    hasError
      ? "border-red-300 focus:border-red-500"
      : "border-slate-200 focus:border-[#ff8f00]"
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
    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </label>
    {children}
    {error !== undefined && (
      <p className="text-red-500 text-xs font-medium flex items-center gap-1 mt-1">
        <AlertCircle size={12} /> {error}
      </p>
    )}
  </div>
);

export default CreateCouponForm;
