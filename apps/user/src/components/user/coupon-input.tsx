import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Tag, X, CheckCircle2, AlertCircle } from "lucide-react";

interface CouponInputProps {
  orderAmount: number;
  // called when a coupon is successfully validated — pass couponId + discountAmount up
  // to whatever is building the booking payload (e.g. checkout page)
  onApplied: (result: {
    couponId: string;
    code: string;
    discountAmount: number;
  }) => void;
  onRemoved: () => void;
}

// Fully reusable — controlled by orderAmount, reports results via callbacks.
// Drop this into any checkout/cart screen.
const CouponInput = ({
  orderAmount,
  onApplied,
  onRemoved,
}: CouponInputProps) => {
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const validateMutation = useMutation(
    rpc.coupons.validate.mutationOptions({
      // A refused coupon comes back as a normal answer ({ valid: false, message }).
      // The generic handler would show that message as a green success toast, so
      // the result is shown inline here instead.
      meta: { quiet: true },
      onSuccess: (data) => {
        if (
          !data.valid ||
          data.couponId === undefined ||
          data.discountAmount === undefined ||
          data.discountAmount === ""
        ) {
          setError(data.message ?? "This coupon is not valid");
          return;
        }
        setAppliedCode(code.trim().toUpperCase());
        setError("");
        onApplied({
          couponId: data.couponId,
          code: code.trim().toUpperCase(),
          discountAmount: Number(data.discountAmount),
        });
      },
      onError: (err) => {
        setError(err.message);
      },
    }),
  );

  const handleApply = () => {
    setError("");
    if (!code.trim()) {
      setError("Enter a coupon code");
      return;
    }
    validateMutation.mutate({
      code: code.trim().toUpperCase(),
      orderAmount: orderAmount.toString(),
    });
  };

  const handleRemove = () => {
    setAppliedCode(null);
    setCode("");
    setError("");
    onRemoved();
  };

  if (appliedCode !== null) {
    return (
      <div className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5">
        <span className="flex items-center gap-2 text-sm font-bold text-emerald-700">
          <CheckCircle2 size={16} /> {appliedCode} applied
        </span>
        <button
          onClick={handleRemove}
          className="text-emerald-600 hover:bg-emerald-100 p-1 rounded-lg"
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError("");
            }}
            placeholder="Enter coupon code"
            className="w-full text-sm font-medium bg-slate-50/50 pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#ff8c00]"
          />
        </div>
        <button
          onClick={handleApply}
          disabled={validateMutation.isPending}
          className="bg-[#ff8c00] hover:bg-orange-600 text-white font-bold px-5 rounded-xl text-sm transition disabled:opacity-50"
        >
          {validateMutation.isPending ? "..." : "Apply"}
        </button>
      </div>
      {error && (
        <p className="text-red-500 text-xs font-medium flex items-center gap-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}
    </div>
  );
};

export default CouponInput;
