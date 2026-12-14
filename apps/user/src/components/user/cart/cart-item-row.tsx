import {
  ChevronRight,
  Clock,
  Minus,
  PackageSearch,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { CartHookItem } from "@/hooks/use-cart";

type CartItemRowProps = {
  item: CartHookItem;
  image?: string | null;
  durationMinutes?: number;
  onViewDetails?: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onRemoveAddon: (addonId: string) => void;
};

const CartItemRow = ({
  item,
  image,
  durationMinutes,
  onViewDetails,
  onIncrement,
  onDecrement,
  onRemove,
  onRemoveAddon,
}: CartItemRowProps) => {
  const basePrice = Number(item.basePrice);
  const price = Number(item.discountPrice ?? item.basePrice);
  const hasDiscount =
    item.discountPrice !== null && Number(item.discountPrice) < basePrice;
  let addonsTotal = 0;
  for (const addon of item.addons) {
    addonsTotal += Number(addon.price);
  }
  const serviceLineTotal = price * item.quantity;
  const resolvedImage = image ?? item.image ?? null;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs transition-colors hover:border-slate-300/80">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
          <div className="flex h-14 w-14 sm:h-24 sm:w-24 md:h-28 md:w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:rounded-2xl border border-slate-100 bg-slate-50">
            {resolvedImage !== null && resolvedImage !== "" ? (
              <img
                src={resolvedImage}
                alt={item.packageName}
                className="h-full w-full object-cover"
              />
            ) : (
              <PackageSearch className="h-5 w-5 sm:h-7 sm:w-7 md:h-8 md:w-8 text-slate-300" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-base text-slate-900 wrap-break-words leading-snug">
              {item.packageName}
            </h3>
            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              <span className="font-bold text-slate-700">₹{price}</span>
              {hasDiscount && (
                <span className="text-slate-400 line-through">₹{basePrice}</span>
              )}
              <span className="text-slate-400">per service</span>
              {durationMinutes !== undefined && durationMinutes > 0 && (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Clock className="h-3 w-3 text-slate-400" />
                  {durationMinutes} mins
                </span>
              )}
            </div>
            {onViewDetails && (
              <button
                type="button"
                onClick={onViewDetails}
                className="mt-1.5 inline-flex items-center gap-0.5 text-xs font-semibold text-[#e67300] hover:underline cursor-pointer"
              >
                View Details <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50/80 p-0.5">
            <button
              type="button"
              aria-label={`Decrease quantity for ${item.packageName}`}
              onClick={onDecrement}
              className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[#ff8c00] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-8 text-center text-sm font-bold tabular-nums text-slate-900">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity for ${item.packageName}`}
              onClick={onIncrement}
              className="h-8 w-8 flex items-center justify-center rounded-lg text-slate-600 transition hover:bg-white hover:text-[#ff8c00] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <p className="min-w-16 text-right text-base font-extrabold tabular-nums text-slate-900">
              ₹{serviceLineTotal}
            </p>

            <button
              type="button"
              aria-label="Remove from cart"
              onClick={onRemove}
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {item.addons.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <span>Selected Add-ons</span>
            <span>₹{addonsTotal}</span>
          </div>
          <ul className="space-y-1.5">
            {item.addons.map((addon) => (
              <li
                key={addon.addonId}
                className="flex items-center justify-between gap-3 text-xs text-slate-600"
              >
                <span className="min-w-0 truncate font-medium">
                  + {addon.name}
                </span>
                <span className="flex items-center gap-2 shrink-0 font-semibold tabular-nums text-slate-800">
                  ₹{Number(addon.price)}
                  <button
                    type="button"
                    aria-label={`Remove ${addon.name}`}
                    onClick={() => {
                      onRemoveAddon(addon.addonId);
                    }}
                    className="rounded-md p-1 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CartItemRow;
