import type { AdminBookingOutput } from "@repo/schemas/bookings";

const PAYMENT_BADGE: Record<string, { label: string; style: string }> = {
  success: {
    label: "Paid",
    style: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  },
  pending: {
    label: "Payment pending",
    style: "bg-amber-50 text-amber-700 border-amber-200/70",
  },
  failed: {
    label: "Payment failed",
    style: "bg-rose-50 text-rose-700 border-rose-200/70",
  },
  refunded: {
    label: "Refunded",
    style: "bg-slate-100 text-slate-600 border-slate-200",
  },
};

interface BookingServicesPaymentProps {
  items: AdminBookingOutput["items"];
  payment: AdminBookingOutput["payment"];
  formatCurrency: (value: string) => string;
  /** The staff modal already has its own payment block. */
  showPayment?: boolean;
}

/** What was booked (service names, quantity, price) and whether it is paid. */
const BookingServicesPayment = ({
  items,
  payment,
  formatCurrency,
  showPayment = true,
}: BookingServicesPaymentProps) => {
  const badge = payment ? PAYMENT_BADGE[payment.status] : undefined;

  return (
    <>
      {items.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Booked service{items.length > 1 ? "s" : ""}
          </p>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
              >
                <span className="font-semibold text-slate-800">
                  {item.packageName}
                  <span className="ml-1.5 text-xs font-bold text-slate-400">
                    × {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-slate-700">
                  {formatCurrency(item.totalPrice)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showPayment && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Payment
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-700">
              {payment
                ? `${formatCurrency(payment.amount)} via ${payment.gateway}`
                : "No payment recorded yet"}
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
              badge?.style ?? "bg-amber-50 text-amber-700 border-amber-200/70"
            }`}
          >
            {badge?.label ?? "Unpaid"}
          </span>
        </div>
      )}
    </>
  );
};

export default BookingServicesPayment;
