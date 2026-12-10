// Bill rules, the same as the server's (apps/server/src/modules/bookings/service.ts):
// each line is unit price × qty plus its add-ons; tax is the package's tax % on its line;
// a coupon comes off the subtotal. The booking the server creates is what the user pays.

export type Bill = {
  subtotal: number;
  discount: number;
  taxes: number;
  total: number;
};

export type BillLine = { total: number; taxPercent: number };

const round2 = (n: number) => Math.round(n * 100) / 100;

export function billFor(lines: BillLine[], discount = 0): Bill {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.total, 0));
  const taxes = round2(lines.reduce((sum, l) => sum + (l.total * l.taxPercent) / 100, 0));
  const off = Math.min(discount, subtotal);
  return { subtotal, discount: off, taxes, total: round2(subtotal - off + taxes) };
}
