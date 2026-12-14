import { createFileRoute, useNavigate,useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, LogIn, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import CartItemRow from "@/components/user/cart/cart-item-row";
import EmptyCart from "@/components/user/cart/empty-cart";
import CreateBookingDialog from "@/components/user/booking/create-booking-dialog";
import type { CheckoutItem } from "@/components/user/booking/create-booking-dialog";

export const Route = createFileRoute("/_user/cart")({
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const { session } = Route.useRouteContext();
  const cart = useCart(session);
  const location = useLocation();
  const [showCheckout, setShowCheckout] = useState(false);

  const checkoutItems: CheckoutItem[] = cart.items.map((item) => ({
    packageId: item.packageId,
    quantity: item.quantity,
    addonIds: item.addons.map((addon) => addon.addonId),
  }));

  const handleCheckoutClick = () => {
    if (!session) {
      return;
    }
    setShowCheckout(true);
  };

  const handleLoginFirst = async () => {
    await navigate({ to: "/login", search: { redirect: location.href } });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          Your Cart
        </h1>
        <p className="text-sm font-medium text-slate-400 mt-0.5">
          Review your selected services before booking
        </p>
      </div>

      {cart.isLoading && (
        <div className="flex items-center justify-center gap-2 py-16 text-slate-400">
          <Loader2 size={20} className="animate-spin" />
          <span className="text-xs font-medium">Loading your cart...</span>
        </div>
      )}

      {!cart.isLoading && cart.items.length === 0 && <EmptyCart />}

      {!cart.isLoading && cart.items.length > 0 && (
        <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)] p-4 sm:p-6">
          {cart.items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onIncrement={() => {
                cart.setQuantity(
                  {
                    id: item.packageId,
                    name: item.packageName,
                    basePrice: item.basePrice,
                    discountPrice: item.discountPrice,
                  },
                  item.quantity + 1,
                );
              }}
              onDecrement={() => {
                cart.setQuantity(
                  {
                    id: item.packageId,
                    name: item.packageName,
                    basePrice: item.basePrice,
                    discountPrice: item.discountPrice,
                  },
                  item.quantity - 1,
                );
              }}
              onRemove={() => {
                cart.removeItem(item.packageId);
              }}
              onRemoveAddon={(addonId) => {
                cart.setAddons(
                  item.packageId,
                  item.addons.filter((addon) => addon.addonId !== addonId),
                );
              }}
            />
          ))}

          <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
            <span className="text-sm font-bold text-slate-600">Total</span>
            <span className="text-lg font-black text-slate-900">
              ₹{cart.totalAmount}
            </span>
          </div>

          <button
            onClick={() => {
              handleCheckoutClick();
            }}
            disabled={!session}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-[#ff8c00] hover:bg-orange-600 text-white font-bold py-3 rounded-xl transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ShoppingBag size={16} />
            Checkout Now
          </button>

          {!session && (
            <button
              onClick={() => {
                void handleLoginFirst();
              }}
              className="w-full mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-[#ff8c00] hover:text-orange-600 py-1"
            >
              <LogIn size={13} />
              Login first
            </button>
          )}
        </div>
      )}

      {showCheckout && (
        <CreateBookingDialog
          items={checkoutItems}
          cartTotal={cart.totalAmount}
          onClose={() => {
            setShowCheckout(false);
          }}
          onSuccess={() => {
            cart.clearCart();
            setShowCheckout(false);
          }}
        />
      )}
    </div>
  );
}
