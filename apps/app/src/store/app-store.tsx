import { createContext, useContext, useState, type ReactNode } from 'react';

import type { PaymentMethod } from '@/api/orders';
import type { Bill } from '@/api/pricing';
import type { Art } from '@/components/ui/cover';
import { ADDRESSES, type Address } from '@/data/addresses';
import { SAMPLE_NOTICES, type Notice } from '@/data/notifications';
import { SAMPLE_ORDERS } from '@/data/sample-orders';

/** `detail` is the provider or category; `slot` the visit time, e.g. "Today, 3 PM". */
export type CartItem = { id: string; name: string; price: number; qty: number; detail?: string; slot?: string; art?: Art };

/** "Sparkle Home Cleaning · Today, 3 PM" */
export const itemLine = (item: CartItem) => [item.detail, item.slot].filter(Boolean).join(' · ');

export type Order = {
  id: string;
  items: CartItem[];
  address: Address;
  method: PaymentMethod;
  bill: Bill;
  /** Payment state. */
  status: 'paid' | 'pay_after_service';
  /** Booking state. */
  state: 'upcoming' | 'completed' | 'cancelled';
  placedAt: number;
  /** The customer's rating once the service is done. */
  review?: Review;
};

export type Review = { rating: number; tags: string[]; text: string };

/** Who the customer prefers for salon, massage and other in-home services. */
export const PREFERENCES = ['No preference', 'Women only', 'Men only'] as const;
export type Preference = (typeof PREFERENCES)[number];

export type User = {
  name: string;
  /** 10-digit mobile number without +91. It is the login, so changing it needs an OTP. */
  phone: string;
  /** For invoices; may be empty. */
  email: string;
  preference: Preference;
  /** Shown to the professional on every booking, e.g. "Pet dog at home". */
  notes: string;
  /** Opted in to booking messages on WhatsApp. */
  whatsapp: boolean;
  /** Local or remote image URI. */
  avatar: string | null;
};

const NEW_USER: Omit<User, 'name' | 'phone'> = { email: '', preference: 'No preference', notes: '', whatsapp: true, avatar: null };

type AppStore = {
  user: User | null;
  signIn: (user: Pick<User, 'name' | 'phone'>) => void;
  updateUser: (patch: Partial<User>) => void;
  signOut: () => void;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  qtyInCart: (id: string) => number;
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  /** Sets an item's quantity; 0 removes it. */
  setQty: (id: string, qty: number) => void;
  clearCart: () => void;
  saved: string[];
  toggleSaved: (proId: string) => void;
  /** Where the service happens; shared by the home header and checkout. */
  address: Address;
  setAddressId: (id: string) => void;
  addresses: Address[];
  /** Adds the address, or replaces the one with the same id. */
  saveAddress: (address: Address) => void;
  orders: Order[];
  addOrder: (order: Order) => void;
  /** Moves every service in the booking to a new visit time. */
  rescheduleOrder: (id: string, slot: string) => void;
  cancelOrder: (id: string) => void;
  reviewOrder: (id: string, review: Review) => void;
  notices: Notice[];
  readNotice: (id: string) => void;
  readAllNotices: () => void;
};

const Store = createContext<AppStore | null>(null);

// ponytail: in-memory only, lost on reload; persist (AsyncStorage / backend) when accounts exist.
/** User, cart, saved professionals, address and bookings, shared by every screen. */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [saved, setSaved] = useState<string[]>(['glow']);
  const [addresses, setAddresses] = useState(ADDRESSES);
  const [addressId, setAddressId] = useState(ADDRESSES[0].id);
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [notices, setNotices] = useState<Notice[]>(SAMPLE_NOTICES);

  // ponytail: the app writes its own notices for what happens on this phone; the server should send them.
  const notify = (n: Omit<Notice, 'id' | 'at' | 'read'>) => setNotices((list) => [{ ...n, id: `n${Date.now()}`, at: Date.now(), read: false }, ...list]);

  const patchOrder = (id: string, patch: (o: Order) => Partial<Order>) => setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...patch(o) } : o)));

  const store: AppStore = {
    user,
    signIn: (u) => setUser({ ...NEW_USER, ...u }),
    updateUser: (patch) => setUser((u) => (u ? { ...u, ...patch } : u)),
    signOut: () => {
      setUser(null);
      setCart([]);
    },
    cart,
    cartCount: cart.reduce((n, i) => n + i.qty, 0),
    cartTotal: cart.reduce((sum, i) => sum + i.qty * i.price, 0),
    qtyInCart: (id) => cart.find((i) => i.id === id)?.qty ?? 0,
    addToCart: (item, qty = 1) =>
      setCart((c) => (c.some((i) => i.id === item.id) ? c.map((i) => (i.id === item.id ? { ...i, qty: i.qty + qty } : i)) : [...c, { ...item, qty }])),
    setQty: (id, qty) => setCart((c) => (qty <= 0 ? c.filter((i) => i.id !== id) : c.map((i) => (i.id === id ? { ...i, qty } : i)))),
    clearCart: () => setCart([]),
    saved,
    toggleSaved: (proId) => setSaved((s) => (s.includes(proId) ? s.filter((id) => id !== proId) : [...s, proId])),
    address: addresses.find((a) => a.id === addressId) ?? addresses[0],
    setAddressId,
    addresses,
    saveAddress: (a) => setAddresses((list) => (list.some((x) => x.id === a.id) ? list.map((x) => (x.id === a.id ? a : x)) : [...list, a])),
    orders,
    addOrder: (order) => {
      setOrders((o) => [order, ...o]);
      notify({ kind: 'booking', title: 'Booking confirmed', body: `${order.items[0].name}${order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''} · ${order.items[0].slot ?? 'Slot to be confirmed'}`, orderId: order.id });
    },
    rescheduleOrder: (id, slot) => {
      patchOrder(id, (o) => ({ items: o.items.map((i) => ({ ...i, slot })) }));
      notify({ kind: 'booking', title: 'Booking rescheduled', body: `Your visit is now ${slot}.`, orderId: id });
    },
    cancelOrder: (id) => {
      patchOrder(id, () => ({ state: 'cancelled' }));
      notify({ kind: 'booking', title: 'Booking cancelled', body: 'Any amount you paid goes back in 3 to 5 working days.', orderId: id });
    },
    reviewOrder: (id, review) => patchOrder(id, () => ({ review })),
    notices,
    readNotice: (id) => setNotices((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n))),
    readAllNotices: () => setNotices((list) => list.map((n) => ({ ...n, read: true }))),
  };

  return <Store.Provider value={store}>{children}</Store.Provider>;
}

export function useAppStore() {
  const store = useContext(Store);
  if (!store) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return store;
}
