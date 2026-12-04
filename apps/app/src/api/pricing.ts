// Pricing rules. The cart uses them for a live estimate; the mock server in ./orders.ts uses them as the
// final price. Once a real backend is connected, the server's quote is what the user pays.

export const VISIT_FEE = 49;
/** Item total at which the visit fee is waived. */
export const FREE_VISIT_AT = 999;
/** GST on services. */
export const TAX_RATE = 0.18;

/** Promo codes: flat rupees off when the item total reaches `min`. `note` is the line shown in the offers list. */
export const PROMO_CODES: Record<string, { off: number; min: number; note: string }> = {
  WELCOME100: { off: 100, min: 299, note: 'For your first booking' },
  HOME150: { off: 150, min: 499, note: 'On any home service' },
  CLEAN250: { off: 250, min: 999, note: 'Best for deep cleaning' },
  BIG500: { off: 500, min: 2499, note: 'On bigger jobs like painting' },
};

export type Bill = {
  subtotal: number;
  discount: number;
  /** Rupees still needed before an entered code applies; 0 when it applies. */
  promoShortBy: number;
  visitFee: number;
  taxes: number;
  total: number;
};

export function priceCart(subtotal: number, code: string | null): Bill {
  const promo = code ? PROMO_CODES[code] : undefined;
  const promoShortBy = promo ? Math.max(0, promo.min - subtotal) : 0;
  const discount = promo && promoShortBy === 0 ? promo.off : 0;
  const visitFee = subtotal === 0 || subtotal >= FREE_VISIT_AT ? 0 : VISIT_FEE;
  const taxes = Math.round((subtotal - discount) * TAX_RATE);
  return { subtotal, discount, promoShortBy, visitFee, taxes, total: subtotal - discount + visitFee + taxes };
}
