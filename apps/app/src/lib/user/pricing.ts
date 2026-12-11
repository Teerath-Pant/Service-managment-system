// Bill rules, the same as the server's (apps/server/src/modules/bookings/service.ts):
// each line is unit price × qty plus its add-ons; prices include GST at the package's tax %,
// so it is not added on top; a coupon comes off the subtotal and lowers the GST inside it in
// proportion. The booking the server creates is what the user pays.
import { bookingGst } from '@repo/shared/gst';

export type Bill = {
  subtotal: number;
  discount: number;
  /** GST inside the total (on bookings made before prices included GST: added on top). */
  taxes: number;
  /** GST %, for the label. */
  taxRate: number;
  taxIncluded: boolean;
  total: number;
};

export type BillLine = { total: number; taxPercent: number };

const round2 = (n: number) => Math.round(n * 100) / 100;

export function billFor(lines: BillLine[], discount = 0): Bill {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.total, 0));
  const off = Math.min(discount, subtotal);
  const total = round2(subtotal - off);
  const inside = lines.reduce((sum, l) => sum + (l.total * l.taxPercent) / (100 + l.taxPercent), 0);
  const taxes = subtotal > 0 ? round2((inside * total) / subtotal) : 0;
  const { rate } = bookingGst({ subtotal, discountAmount: off, taxAmount: taxes, totalAmount: total });
  return { subtotal, discount: off, taxes, taxRate: rate, taxIncluded: true, total };
}
