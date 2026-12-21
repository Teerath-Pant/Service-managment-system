// Package prices include GST: the price is what the customer pays, and the
// package's tax % says how much of it is GST. The server does the same sums
// with Decimal (apps/server/src/modules/bookings).

const round2 = (n: number) => Math.round(n * 100) / 100;

/** GST inside a GST-inclusive amount: at 18%, ₹118 holds ₹18. */
export const gstInside = (amount: number, ratePercent: number) =>
  ratePercent > 0 ? round2((amount * ratePercent) / (100 + ratePercent)) : 0;

/**
 * The GST inside several GST-inclusive lines, in total and per rate. Like the
 * server, it adds each line's unrounded GST and rounds once, so the total is
 * the booking's tax amount. The per-rate amounts add up to that total (the
 * last rate takes any paisa of rounding).
 */
export const gstByRate = (
  lines: { amount: number; ratePercent: number }[],
) => {
  const unrounded = new Map<number, number>();
  for (const { amount, ratePercent } of lines) {
    if (ratePercent > 0) {
      unrounded.set(
        ratePercent,
        (unrounded.get(ratePercent) ?? 0) +
          (amount * ratePercent) / (100 + ratePercent),
      );
    }
  }

  const total = round2([...unrounded.values()].reduce((sum, v) => sum + v, 0));
  const rates = [...unrounded.entries()].toSorted(([a], [b]) => a - b);

  let remaining = total;
  const byRate = rates.map(([ratePercent, value], index) => {
    const gst = index === rates.length - 1 ? round2(remaining) : round2(value);
    remaining -= gst;
    return { ratePercent, gst };
  });

  return { total, byRate };
};

/**
 * A booking's GST from its stored amounts: the rate, and whether it is inside
 * the total. Bookings made before prices included GST had it added on top.
 */
export const bookingGst = (b: {
  subtotal: string | number;
  discountAmount: string | number;
  taxAmount: string | number;
  totalAmount: string | number;
}) => {
  const amount = Number(b.taxAmount);
  const total = Number(b.totalAmount);
  // The amount before GST, whether GST was inside the total or on top.
  const base = total - amount;
  return {
    amount,
    rate: amount > 0 && base > 0 ? Math.round((amount / base) * 1000) / 10 : 0,
    included:
      Math.abs(total - (Number(b.subtotal) - Number(b.discountAmount))) < 0.01,
  };
};

/** "GST 18% (included)", or "GST 18%" for an old booking with GST on top. */
export const gstLabel = (rate: number, included: boolean) =>
  `GST${rate > 0 ? ` ${rate}%` : ""}${included ? " (included)" : ""}`;

/** The GST label for a booking's amounts. */
export const bookingGstLabel = (b: Parameters<typeof bookingGst>[0]) => {
  const { rate, included } = bookingGst(b);
  return gstLabel(rate, included);
};
