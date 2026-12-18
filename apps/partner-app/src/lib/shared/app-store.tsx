import { createContext, useContext, type ReactNode } from 'react';

import type { Art } from '@/components/shared/ui/cover';
import { authClient } from '@/lib/shared/auth-client';
import { queryClient } from '@/lib/shared/rpc';
import { unregisterPush } from '@/lib/shared/push';

/** One booked line, as shown in order summaries. `detail` is the provider or category; `slot` the visit time. */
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
  addons?: { id: string; name: string }[];
  /** What the line costs; defaults to price × qty. */
  lineTotal?: number;
};

/** "Sparkle Home Cleaning · Today, 3 PM" */
export const itemLine = (item: CartItem) => [item.detail, item.slot].filter(Boolean).join(' · ');

type AppStore = { signOut: () => Promise<void> };

const Store = createContext<AppStore | null>(null);

/** Shared by every screen: signing out also drops the push token and every cached query. */
export function AppStoreProvider({ children }: { children: ReactNode }) {
  const store: AppStore = {
    signOut: async () => {
      await unregisterPush();
      await authClient.signOut();
      queryClient.clear();
    },
  };
  return <Store.Provider value={store}>{children}</Store.Provider>;
}

export function useAppStore() {
  const store = useContext(Store);
  if (!store) throw new Error('useAppStore must be used inside <AppStoreProvider>');
  return store;
}
