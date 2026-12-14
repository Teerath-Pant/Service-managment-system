import { Trash2, X } from "lucide-react";
import type { CartHookItem } from "@/hooks/use-cart";

type CartItemRowProps = {
  item: CartHookItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
  onRemoveAddon: (addonId: string) => void;
};

const CartItemRow = ({
  item,
  onIncrement,
  onDecrement,
  onRemove,
  onRemoveAddon,
}: CartItemRowProps) => {
  const price = Number(item.discountPrice ?? item.basePrice);
  const addonsTotal = item.addons.reduce((sum, a) => sum + Number(a.price), 0);

  return (
    <div className="py-4 border-b border-slate-100 last:border-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-bold text-sm text-slate-900 wrap-break-words sm:truncate">
            {item.packageName}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-0.5">
            ₹{price} each
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-1">
            <button
              type="button"
              onClick={onDecrement}
              className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
            >
              -
            </button>
            <span className="text-sm font-bold text-slate-800 w-5 text-center">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={onIncrement}
              className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
            >
              +
            </button>
          </div>

          <div className="flex items-center gap-3">
            <p className="text-sm font-black text-slate-900 w-16 text-right">
              ₹{price * item.quantity}
            </p>

            <button
              type="button"
              aria-label="Remove from cart"
              onClick={onRemove}
              className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>

      {item.addons.length > 0 && (
        <ul className="mt-2 space-y-1 border-l-2 border-orange-100 pl-3">
          {item.addons.map((addon) => (
            <li
              key={addon.addonId}
              className="flex items-center justify-between gap-3 text-xs text-slate-500"
            >
              <span className="min-w-0 truncate">+ {addon.name}</span>
              <span className="flex items-center gap-2 font-semibold text-slate-700">
                ₹{Number(addon.price)}
                <button
                  type="button"
                  aria-label={`Remove ${addon.name}`}
                  onClick={() => {
                    onRemoveAddon(addon.addonId);
                  }}
                  className="rounded p-0.5 text-slate-300 hover:bg-red-50 hover:text-red-500"
                >
                  <X size={13} />
                </button>
              </span>
            </li>
          ))}
          <li className="text-right text-[11px] font-semibold text-slate-400">
            Add-ons ₹{addonsTotal}
          </li>
        </ul>
      )}
    </div>
  );
};

export default CartItemRow;
