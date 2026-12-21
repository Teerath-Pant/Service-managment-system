import { useQueries } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Loader2,
  LogIn,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { authClient } from "@shared/lib/auth-client";
import { gstByRate, gstLabel } from "@repo/shared/gst";
import { useCart } from "@/hooks/use-cart";
import { formatCurrency } from "@/components/user/booking/booking-format";
import CartItemRow from "@/components/user/cart/cart-item-row";
import EmptyCart from "@/components/user/cart/empty-cart";
import ModalWrapper from "@/components/user/Modal";
import PackageDetailsModal from "@/components/user/package-details-modal";
import type { PackageDetailsData } from "@/components/user/package-details-modal";
import CreateBookingDialog from "@/components/user/booking/create-booking-dialog";
import type { CheckoutItem } from "@/components/user/booking/create-booking-dialog";

export const Route = createFileRoute("/_user/cart")({
  head: () => ({ meta: [{ title: "Your Cart | OdyNow" }] }),
  component: CartPage,
});

function CartPage() {
  const navigate = useNavigate();
  const { data: sessionData, isPending: sessionPending } =
    authClient.useSession();
  const session =
    sessionData?.user.role === "customer" ? sessionData : null;
  const cart = useCart(session);
  const isCartLoading = sessionPending || cart.isLoading;
  const location = useLocation();
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedPackage, setSelectedPackage] =
    useState<PackageDetailsData | null>(null);

  const packageQueries = useQueries({
    queries: cart.items.map((item) => ({
      ...rpc.services.packages.get.queryOptions({
        input: { id: item.packageId },
      }),
      staleTime: 5 * 60_000,
    })),
  });

  const packageById = new Map<string, PackageDetailsData>();
  for (const [index, item] of cart.items.entries()) {
    const pkg = packageQueries[index]?.data;
    if (pkg) {
      packageById.set(item.packageId, pkg);
    }
  }

  const checkoutItems: CheckoutItem[] = cart.items.map((item) => ({
    packageId: item.packageId,
    quantity: item.quantity,
    addonIds: item.addons.map((addon) => addon.addonId),
  }));

  let servicesSubtotal = 0;
  let addonsSubtotal = 0;
  let totalSavings = 0;
  // What the customer pays for each line, with the GST rate of its package.
  // Prices already include GST, so this only splits the total, never adds.
  const gstLines: { amount: number; ratePercent: number }[] = [];
  for (const item of cart.items) {
    const basePrice = Number(item.basePrice);
    const effectivePrice = Number(item.discountPrice ?? item.basePrice);
    // Subtotal is the list price (MRP) so that subtotal - savings = what the
    // customer pays. Showing the discounted price here as well made the
    // summary subtract the saving twice in the reader's head.
    servicesSubtotal += Math.max(basePrice, effectivePrice) * item.quantity;
    if (item.discountPrice !== null && basePrice > effectivePrice) {
      totalSavings += (basePrice - effectivePrice) * item.quantity;
    }
    // Add-ons are charged once per package, not per unit (same as the server).
    let lineTotal = effectivePrice * item.quantity;
    for (const addon of item.addons) {
      addonsSubtotal += Number(addon.price);
      lineTotal += Number(addon.price);
    }
    const taxPercentage = packageById.get(item.packageId)?.taxPercentage;
    if (taxPercentage !== undefined) {
      gstLines.push({ amount: lineTotal, ratePercent: Number(taxPercentage) });
    }
  }

  // The rates come with the package details, so wait until every one is here
  // rather than show a GST amount that then changes.
  const gstKnown = gstLines.length === cart.items.length;
  const gstLoading = packageQueries.some((query) => query.isPending);
  const gst = gstByRate(gstLines);
  const priceBeforeGst =
    Math.round((cart.totalAmount - gst.total) * 100) / 100;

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
    <div className="flex-1 bg-slate-50/70 py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Your Cart
              </h1>
              {!isCartLoading && cart.totalCount > 0 && (
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-bold text-[#e67300] ring-1 ring-orange-200/70">
                  {cart.totalCount}{" "}
                  {cart.totalCount === 1 ? "service" : "services"}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Review your selected services before booking
            </p>
          </div>

          <Link
            to="/services-page"
            className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-orange-200 hover:text-[#ff8c00]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Browse Services
          </Link>
        </div>

        {isCartLoading && (
          <div className="flex items-center justify-center gap-2 rounded-3xl border border-slate-200/80 bg-white py-20 text-slate-400 shadow-sm">
            <Loader2 size={20} className="animate-spin text-[#ff8c00]" />
            <span className="text-sm font-medium">Loading your cart...</span>
          </div>
        )}

        {!isCartLoading && cart.items.length === 0 && <EmptyCart />}

        {!isCartLoading && cart.items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-3.5">
              {cart.items.map((item) => {
                const pkgDetails = packageById.get(item.packageId);
                return (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    image={pkgDetails?.image ?? item.image ?? null}
                    durationMinutes={pkgDetails?.durationMinutes}
                    onViewDetails={
                      pkgDetails
                        ? () => {
                            setSelectedPackage(pkgDetails);
                          }
                        : undefined
                    }
                    onIncrement={() => {
                      cart.setQuantity(
                        {
                          id: item.packageId,
                          name: item.packageName,
                          basePrice: item.basePrice,
                          discountPrice: item.discountPrice,
                          image: pkgDetails?.image ?? item.image ?? null,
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
                          image: pkgDetails?.image ?? item.image ?? null,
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
                );
              })}
            </div>

            {/* Summary Panel */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Booking Summary
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Upfront prices before you confirm
                </p>
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Services subtotal</span>
                  <span className="font-semibold tabular-nums text-slate-900">
                    ₹{servicesSubtotal}
                  </span>
                </div>

                {addonsSubtotal > 0 && (
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Add-ons</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      ₹{addonsSubtotal}
                    </span>
                  </div>
                )}

                {totalSavings > 0 && (
                  <div className="flex items-center justify-between text-emerald-600">
                    <span>Package savings</span>
                    <span className="font-bold tabular-nums">
                      -₹{totalSavings}
                    </span>
                  </div>
                )}

                <div className="pt-3 mt-1 border-t border-slate-100 flex items-baseline justify-between">
                  <div>
                    <span className="text-sm font-bold text-slate-900">
                      Total
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Inclusive of GST · Coupons at checkout
                    </p>
                  </div>
                  <span className="text-2xl font-black tabular-nums text-slate-900">
                    ₹{cart.totalAmount}
                  </span>
                </div>

                {/* How much of the total is GST. */}
                {gstKnown && gst.total > 0 && (
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5 space-y-1.5 text-xs">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      Included in your total
                    </p>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Price before GST</span>
                      <span className="font-semibold tabular-nums text-slate-800">
                        {formatCurrency(String(priceBeforeGst))}
                      </span>
                    </div>
                    {gst.byRate.map(({ ratePercent, gst: amount }) => (
                      <div
                        key={ratePercent}
                        className="flex items-center justify-between text-slate-600"
                      >
                        <span>{gstLabel(ratePercent, false)}</span>
                        <span className="font-semibold tabular-nums text-slate-800">
                          {formatCurrency(String(amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {!gstKnown && gstLoading && (
                  <p className="text-[11px] text-slate-400">Calculating GST…</p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleCheckoutClick();
                  }}
                  disabled={!session}
                  className="w-full flex items-center justify-center gap-2 bg-[#ff8c00] hover:bg-orange-600 text-white font-bold py-3.5 rounded-2xl shadow-md shadow-orange-500/15 transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Checkout Now
                </button>

                {!session && (
                  <button
                    type="button"
                    onClick={() => {
                      void handleLoginFirst();
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-orange-50/70 hover:bg-orange-100/70 text-xs font-bold text-[#e67300] py-2.5 transition-colors cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Login first to checkout
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Verified OdyNow professionals only</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#ff8c00] shrink-0" />
                  <span>Reschedule or manage easily from bookings</span>
                </div>
              </div>
            </aside>
          </div>
        )}

        {showCheckout && (
          <CreateBookingDialog
            items={checkoutItems}
            cartTotal={cart.totalAmount}
            onClose={() => {
              setShowCheckout(false);
            }}
            // The dialog stays open to confirm the booking, then closes itself.
            onSuccess={() => {
              cart.clearCart();
            }}
          />
        )}

        <ModalWrapper
          isOpen={selectedPackage !== null}
          onClose={() => {
            setSelectedPackage(null);
          }}
        >
          {selectedPackage && (
            <PackageDetailsModal
              pkg={selectedPackage}
              imageSrc={selectedPackage.image ?? null}
              quantity={cart.getQuantity(selectedPackage.id)}
              selectedAddonIds={(
                cart.items.find((i) => i.packageId === selectedPackage.id)
                  ?.addons ?? []
              ).map((a) => a.addonId)}
              onToggleAddon={(addon) => {
                const current =
                  cart.items.find((i) => i.packageId === selectedPackage.id)
                    ?.addons ?? [];
                const next = current.some((a) => a.addonId === addon.addonId)
                  ? current.filter((a) => a.addonId !== addon.addonId)
                  : [...current, addon];
                cart.setAddons(selectedPackage.id, next);
              }}
              onAdd={() => {
                cart.setQuantity(
                  selectedPackage,
                  cart.getQuantity(selectedPackage.id) + 1,
                );
              }}
              onDecrease={() => {
                cart.setQuantity(
                  selectedPackage,
                  cart.getQuantity(selectedPackage.id) - 1,
                );
              }}
            />
          )}
        </ModalWrapper>
      </div>
    </div>
  );
}
