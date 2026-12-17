import type { CouponOutput } from "@repo/schemas/coupon";
import { DiscountType } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Ban, Calendar, Loader2, Plus, Tag, Ticket } from "lucide-react";
import { useState } from "react";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { PageHeader } from "@/components/shared/page-header";

const PAGE_SIZE = 10;
const PRICE_REGEX = /^\d+(?:\.\d{1,2})?$/u;

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:outline-none";
const labelClass =
  "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1";

function getStatusBadge(coupon: CouponOutput) {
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
}

function CreateCouponModal({ onClose }: { onClose: () => void }) {
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>(
    DiscountType.values[0],
  );
  const [discountValue, setDiscountValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minimumOrder, setMinimumOrder] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation(
    rpc.coupons.create.mutationOptions({
      meta: { successMessage: "Coupon created" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.coupons.key() });
        onClose();
      },
      onError: (err) => {
        setError(err.message);
      },
    }),
  );

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    if (code.trim().length < 3) {
      setError("Coupon code must be at least 3 characters.");
      return;
    }
    if (title.trim().length < 2) {
      setError("Coupon title is required.");
      return;
    }
    if (!PRICE_REGEX.test(discountValue.trim()) || Number(discountValue) <= 0) {
      setError("Enter a valid positive discount value.");
      return;
    }
    if (startsAt === "" || expiresAt === "") {
      setError("Start and expiry dates are required.");
      return;
    }
    const startDate = new Date(startsAt);
    const expiryDate = new Date(expiresAt);
    if (expiryDate <= startDate) {
      setError("Expiry date must be after start date.");
      return;
    }

    createMutation.mutate({
      code: code.trim().toUpperCase(),
      title: title.trim(),
      discountType,
      discountValue: discountValue.trim(),
      ...(maxDiscount.trim() === ""
        ? {}
        : { maxDiscount: maxDiscount.trim() }),
      ...(minimumOrder.trim() === ""
        ? {}
        : { minimumOrder: minimumOrder.trim() }),
      ...(usageLimit.trim() === ""
        ? {}
        : { usageLimit: Number(usageLimit.trim()) }),
      startsAt: startDate,
      expiresAt: expiryDate,
      isActive,
    });
  };

  return (
    <FranchiseModal
      title="Create Franchise Coupon"
      subtitle="Promo codes created here belong to your franchise."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="cpn-code" className={labelClass}>
              Code
            </label>
            <input
              id="cpn-code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
              }}
              placeholder="SUMMER100"
              className={`${fieldClass} font-mono uppercase`}
            />
          </div>
          <div>
            <label htmlFor="cpn-title" className={labelClass}>
              Title
            </label>
            <input
              id="cpn-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
              }}
              placeholder="Summer Special"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cpn-type" className={labelClass}>
              Discount Type
            </label>
            <select
              id="cpn-type"
              value={discountType}
              onChange={(e) => {
                setDiscountType(
                  DiscountType.values.find((v) => v === e.target.value) ??
                    DiscountType.values[0],
                );
              }}
              className={fieldClass}
            >
              {DiscountType.values.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cpn-val" className={labelClass}>
              Discount Value
            </label>
            <input
              id="cpn-val"
              inputMode="decimal"
              value={discountValue}
              onChange={(e) => {
                setDiscountValue(e.target.value);
              }}
              placeholder={discountType === "percentage" ? "15" : "100"}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cpn-max" className={labelClass}>
              Max Discount (₹ opt.)
            </label>
            <input
              id="cpn-max"
              inputMode="decimal"
              value={maxDiscount}
              onChange={(e) => {
                setMaxDiscount(e.target.value);
              }}
              placeholder="250"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cpn-min" className={labelClass}>
              Min Order (₹ opt.)
            </label>
            <input
              id="cpn-min"
              inputMode="decimal"
              value={minimumOrder}
              onChange={(e) => {
                setMinimumOrder(e.target.value);
              }}
              placeholder="500"
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cpn-start" className={labelClass}>
              Starts At
            </label>
            <input
              id="cpn-start"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => {
                setStartsAt(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
          <div>
            <label htmlFor="cpn-exp" className={labelClass}>
              Expires At
            </label>
            <input
              id="cpn-exp"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => {
                setExpiresAt(e.target.value);
              }}
              className={fieldClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cpn-limit" className={labelClass}>
            Usage Limit (optional)
          </label>
          <input
            id="cpn-limit"
            type="number"
            value={usageLimit}
            onChange={(e) => {
              setUsageLimit(e.target.value);
            }}
            placeholder="100"
            className={fieldClass}
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => {
              setIsActive(e.target.checked);
            }}
            className="h-4 w-4 rounded border-slate-300 accent-[#ff8c00]"
          />
          Active immediately
        </label>

        {error !== null && (
          <p className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
            <AlertCircle size={14} />
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67300] disabled:opacity-50"
          >
            {createMutation.isPending && (
              <Loader2 size={13} className="animate-spin" />
            )}
            <span>Create Coupon</span>
          </button>
        </div>
      </form>
    </FranchiseModal>
  );
}

export function FranchiseCouponsView() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [openCreate, setOpenCreate] = useState(false);

  const couponsQuery = useQuery(
    rpc.coupons.list.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
    }),
  );

  const deactivateMutation = useMutation(
    rpc.coupons.deactivate.mutationOptions({
      meta: { successMessage: "Coupon deactivated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.coupons.key() });
      },
    }),
  );

  const items = couponsQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Ticket}
        title="Discount Coupons"
        description="Create promotional discount codes for customers and deactivate finished campaigns."
        actions={
          <button
            type="button"
            onClick={() => {
              setOpenCreate(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67300]"
          >
            <Plus size={15} />
            <span>Create Coupon</span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {couponsQuery.isLoading && <LoadingState label="Loading coupons…" />}
        {!couponsQuery.isLoading && items.length === 0 && (
          <EmptyState
            icon={Ticket}
            title="No coupons created yet"
            description="Launch a promotional coupon for bookings in your franchise."
          />
        )}
        {!couponsQuery.isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3">Coupon</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-bold text-slate-800">
                      <span className="mr-2 inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 font-mono text-xs font-extrabold text-[#e67300]">
                        <Tag size={11} />
                        {coupon.code}
                      </span>
                      {coupon.title}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-slate-700">
                      {coupon.discountType === DiscountType.values[0]
                        ? `${coupon.discountValue}%`
                        : `₹${coupon.discountValue}`}
                      {Number(coupon.minimumOrder) > 0 && (
                        <span className="ml-1.5 font-normal text-slate-400">
                          (min ₹{coupon.minimumOrder})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                      {coupon.usedCount}
                      {coupon.usageLimit === null
                        ? ""
                        : ` / ${coupon.usageLimit}`}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} />
                        {coupon.expiresAt.toLocaleDateString("en-IN")}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">{getStatusBadge(coupon)}</td>
                    <td className="px-6 py-3.5 text-right">
                      {coupon.isActive && (
                        <button
                          type="button"
                          disabled={deactivateMutation.isPending}
                          onClick={() => {
                            deactivateMutation.mutate({ id: coupon.id });
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <Ban size={12} />
                          <span>Deactivate</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {couponsQuery.data !== undefined && items.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={couponsQuery.data.page}
              totalPages={couponsQuery.data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={couponsQuery.data.total}
              itemsCount={items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {openCreate && (
        <CreateCouponModal
          onClose={() => {
            setOpenCreate(false);
          }}
        />
      )}
    </div>
  );
}
