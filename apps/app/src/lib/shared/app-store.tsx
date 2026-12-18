import { createContext, useContext, useState, type ReactNode } from 'react';

import type { BillLine } from '@/lib/user/pricing';
import { useServerCart } from '@/lib/user/cart';
import type { Art } from '@/components/shared/ui/cover';
import type { Address } from '@/data/addresses';
import { useAddresses, useUpdateAddress } from '@/lib/user/addresses';
import { authClient, useSessionUser } from '@/lib/shared/auth-client';
import { queryClient } from '@/lib/shared/rpc';
import { unregisterPush } from '@/lib/shared/push';

/** `detail` is the provider or category; `slot` the visit time, e.g. "Today, 3 PM". */
export type CartItem = {
  id: string;
  name: string;
  /** Unit price, add-ons included. */
  price: number;
  /** Unit price before the discount, when there is one (struck out). */
  mrp?: number;
  qty: number;
  detail?: string;
  slot?: string;
  art?: Art;
  /** Backend package and add-ons; `id` defaults to the package id. */
  packageId?: string;
  addonIds?: string[];
  addons?: { id: string; name: string }[];
  /** What the line costs; defaults to price × qty. */
  lineTotal?: number;
};

/** "Sparkle Home Cleaning · Today, 3 PM" */
export const itemLine = (item: CartItem) => [item.detail, item.slot].filter(Boolean).join(' · ');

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

const NEW_USER: Omit<User, 'name' | 'phone' | 'email'> = { preference: 'No preference', notes: '', whatsapp: true, avatar: null };

type AppStore = {
  /** The logged-in account (better-auth session), with this phone's profile extras. */
  user: User | null;
  updateUser: (patch: Partial<User>) => void;
  signOut: () => Promise<void>;
  /** The server cart: its id (for booking), lines, and the tax per line for the bill. */
  cartId: string | null;
  cart: CartItem[];
  cartLines: BillLine[];
  cartLoading: boolean;
  cartCount: number;
  cartTotal: number;
  qtyInCart: (id: string) => number;
  /** Adds one of a package; guests go to login. `onDone` runs once the server has it. */
  addToCart: (packageId: string, addonIds?: string[], onDone?: () => void) => void;
  /** Sets an item's quantity; 0 removes it. */
  setQty: (id: string, qty: number) => void;
  /** Replaces a cart line's add-ons. */
  setAddons: (id: string, addonIds: string[]) => void;
  /** An add or an update is on its way to the server. */
  cartBusy: boolean;
  clearCart: () => void;
  /** Where the service happens; shared by the home header and checkout. */
  /** Null until the user saves an address. */
  address: Address | null;
  setAddressId: (id: string) => void;
  /** Saved addresses from the server; add or edit them with @/lib/addresses. */
  addresses: Address[];
  addressesLoading: boolean;
  /** Re-reads the session after the profile changes on the server. */
  refreshUser: () => void;
};

const Store = createContext<AppStore | null>(null);

// ponytail: in-memory only, lost on reload; persist (AsyncStorage / backend) when accounts exist.
/** User, cart and address, shared by every screen. */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const { user: account, refetch } = useSessionUser();
  // ponytail: preference, notes, whatsapp live only on this phone; the backend has no fields for them yet.
  const [extras, setExtras] = useState<Partial<User>>({});
  const user: User | null = account
    ? { ...NEW_USER, name: account.name, email: account.email, phone: account.phone ?? '', avatar: account.image ?? null, ...extras }
    : null;
  const cart = useServerCart();
  const { addresses, loading: addressesLoading, defaultId } = useAddresses();
  // The picked address for this session; falls back to the default one.
  const [addressId, setAddressId] = useState<string | null>(null);
  const makeDefault = useUpdateAddress();
  // The server prices the cart and picks the franchise by the default address, so the picked one becomes it.
  // Local state switches at once; the update then refreshes services, banners and cart (rpc.ts).
  const pickAddress = (id: string) => {
    setAddressId(id);
    if (!addresses.find((a) => a.id === id)?.raw?.isDefault) makeDefault.mutate({ id, isDefault: true });
  };

  const store: AppStore = {
    user,
    updateUser: (patch) => setExtras((e) => ({ ...e, ...patch })),
    signOut: async () => {
      await unregisterPush();
      await authClient.signOut();
      setExtras({});
      queryClient.clear();
    },
    cartId: cart.cartId,
    cart: cart.items,
    cartLines: cart.lines,
    cartLoading: cart.loading,
    cartCount: cart.count,
    cartTotal: cart.total,
    qtyInCart: cart.qtyInCart,
    addToCart: cart.add,
    setQty: cart.setQty,
    setAddons: cart.setAddons,
    cartBusy: cart.busy,
    clearCart: cart.clear,
    address: addresses.find((a) => a.id === addressId) ?? addresses.find((a) => a.id === defaultId) ?? null,
    setAddressId: pickAddress,
    addresses,
    addressesLoading,
    refreshUser: () => void refetch(),
  };

  return <Store.Provider value={store}>{children}</Store.Provider>;
}

export function useAppStore() {
  const store = useContext(Store);
  if (!store) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return store;
}
