// The app's only door to the backend for pricing and orders.
// Set EXPO_PUBLIC_API_URL (in .env) to use your server; without it a local mock answers, so the app still works.
import { priceCart, type Bill } from './pricing';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export type PaymentMethod = 'upi_app' | 'upi_id' | 'card' | 'after_service';

/** `price` is the app's estimate only; the server must use its own catalogue price for each `id`. */
export type QuoteRequest = { items: { id: string; qty: number; price: number }[]; promoCode: string | null };
/** `preference` and `notes` come from the profile so the assigned professional sees them. */
export type PlaceOrderRequest = QuoteRequest & { addressId: string; method: PaymentMethod; upiId?: string; preference?: string; notes?: string };
export type PlaceOrderResponse = { orderId: string; bill: Bill; status: 'paid' | 'pay_after_service' };

/** Final price for the cart, as the server works it out. Server: POST /cart/quote → Bill */
export function quoteCart(req: QuoteRequest): Promise<Bill> {
  if (API_URL) return post('/cart/quote', req);
  return mock(() => priceCart(subtotal(req), req.promoCode));
}

/**
 * Creates the booking and takes payment. Server: POST /orders → PlaceOrderResponse
 * For UPI and card the server starts the payment with its gateway (e.g. Razorpay) and only
 * answers once the gateway confirms; card details never pass through this app.
 */
export function placeOrder(req: PlaceOrderRequest): Promise<PlaceOrderResponse> {
  if (API_URL) return post('/orders', req);
  return mock(
    () => ({
      orderId: `HE${Date.now().toString(36).toUpperCase()}`,
      bill: priceCart(subtotal(req), req.promoCode),
      status: req.method === 'after_service' ? 'pay_after_service' : 'paid',
    }),
    1400,
  );
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path} failed with ${res.status}`);
  return res.json() as Promise<T>;
}

const subtotal = (req: QuoteRequest) => req.items.reduce((sum, i) => sum + i.price * i.qty, 0);

/** Answers like a server would, after a short delay. */
const mock = <T,>(make: () => T, ms = 600) => new Promise<T>((resolve) => setTimeout(() => resolve(make()), ms));
