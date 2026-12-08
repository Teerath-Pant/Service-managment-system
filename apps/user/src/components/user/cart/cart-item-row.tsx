// import { Trash2 } from "lucide-react";
// import type { CartHookItem } from "@/hooks/use-cart";

// type CartItemRowProps = {
//   item: CartHookItem;
//   onIncrement: () => void;
//   onDecrement: () => void;
//   onRemove: () => void;
// };

// const CartItemRow = ({ item, onIncrement, onDecrement, onRemove }: CartItemRowProps) => {
//   const price = Number(item.discountPrice ?? item.basePrice);

//   return (
//     <div className="flex items-center justify-between gap-4 py-4 border-b border-slate-100 last:border-0">
//       <div className="min-w-0">
//         <p className="font-bold text-sm text-slate-900 truncate">{item.packageName}</p>
//         <p className="text-xs font-semibold text-slate-500 mt-0.5">₹{price} each</p>
//       </div>

//       <div className="flex items-center gap-3 shrink-0">
//         <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-1">
//           <button
//             onClick={onDecrement}
//             className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
//           >
//             -
//           </button>
//           <span className="text-sm font-bold text-slate-800 w-5 text-center">
//             {item.quantity}
//           </span>
//           <button
//             onClick={onIncrement}
//             className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
//           >
//             +
//           </button>
//         </div>

//         <p className="text-sm font-black text-slate-900 w-16 text-right">
//           ₹{price * item.quantity}
//         </p>

//         <button
//           onClick={onRemove}
//           className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
//         >
//           <Trash2 size={15} />
//         </button>
//       </div>
//     </div>
//   );
// };

// export default CartItemRow;

import { Trash2 } from "lucide-react";
import type { CartHookItem } from "@/hooks/use-cart";

type CartItemRowProps = {
  item: CartHookItem;
  onIncrement: () => void;
  onDecrement: () => void;
  onRemove: () => void;
};

const CartItemRow = ({ item, onIncrement, onDecrement, onRemove }: CartItemRowProps) => {
  const price = Number(item.discountPrice ?? item.basePrice);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-slate-100 last:border-0">
      {/* Left Section: Package Name & Price */}
      <div className="min-w-0 flex-1">
        <p className="font-bold text-sm text-slate-900 wrap-break-words sm:truncate">
          {item.packageName}
        </p>
        <p className="text-xs font-semibold text-slate-500 mt-0.5">
          ₹{price} each
        </p>
      </div>

      {/* Right Section: Actions & Total Price */}
      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 mt-2 sm:mt-0">
        {/* Quantity Controls */}
        <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-1">
          <button
            onClick={onDecrement}
            className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
          >
            -
          </button>
          <span className="text-sm font-bold text-slate-800 w-5 text-center">
            {item.quantity}
          </span>
          <button
            onClick={onIncrement}
            className="w-7 h-7 flex items-center justify-center text-[#ff8c00] font-bold hover:bg-slate-100 rounded"
          >
            +
          </button>
        </div>

        {/* Total Price & Delete Button Container */}
        <div className="flex items-center gap-3">
          <p className="text-sm font-black text-slate-900 w-16 text-right">
            ₹{price * item.quantity}
          </p>

          <button
            onClick={onRemove}
            className="text-slate-300 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItemRow;