const GUEST_CART_KEY = "guest-cart";

export type GuestCartAddon = {
  addonId: string;
  name: string;
  price: string;
};

export type GuestCartItem = {
  packageId: string;
  packageName: string;
  basePrice: string;
  discountPrice: string | null;
  image?: string | null;
  quantity: number;
  addons: GuestCartAddon[];
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const toAddon = (value: unknown): GuestCartAddon | null => {
  if (
    isRecord(value) &&
    typeof value.addonId === "string" &&
    typeof value.name === "string" &&
    typeof value.price === "string"
  ) {
    return { addonId: value.addonId, name: value.name, price: value.price };
  }
  return null;
};

// Carts saved before add-ons existed have no `addons`; they read as empty.
const toGuestCartItem = (value: unknown): GuestCartItem | null => {
  if (
    !isRecord(value) ||
    typeof value.packageId !== "string" ||
    typeof value.packageName !== "string" ||
    typeof value.basePrice !== "string" ||
    !(value.discountPrice === null || typeof value.discountPrice === "string") ||
    typeof value.quantity !== "number"
  ) {
    return null;
  }
  const addons = Array.isArray(value.addons)
    ? value.addons
        .map(toAddon)
        .filter((addon): addon is GuestCartAddon => addon !== null)
    : [];
  return {
    packageId: value.packageId,
    packageName: value.packageName,
    basePrice: value.basePrice,
    discountPrice: value.discountPrice,
    image: typeof value.image === "string" ? value.image : null,
    quantity: value.quantity,
    addons,
  };
};

export const getGuestCart = (): GuestCartItem[] => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (raw === null || raw === "") {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .map(toGuestCartItem)
      .filter((item): item is GuestCartItem => item !== null);
  } catch {
    return [];
  }
};

const saveGuestCart = (items: GuestCartItem[]): GuestCartItem[] => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("guest-cart-change"));
  }
  return items;
};

// `addons` undefined keeps the add-ons the item already has.
export const upsertGuestItem = (
  item: Omit<GuestCartItem, "quantity" | "addons">,
  quantity: number,
  addons?: GuestCartAddon[],
): GuestCartItem[] => {
  const cart = getGuestCart();
  const existing = cart.find((i) => i.packageId === item.packageId);
  const withoutItem = cart.filter((i) => i.packageId !== item.packageId);
  if (quantity <= 0) {
    return saveGuestCart(withoutItem);
  }
  return saveGuestCart([
    ...withoutItem,
    { ...item, quantity, addons: addons ?? existing?.addons ?? [] },
  ]);
};

export const setGuestAddons = (
  packageId: string,
  addons: GuestCartAddon[],
): GuestCartItem[] =>
  saveGuestCart(
    getGuestCart().map((i) => (i.packageId === packageId ? { ...i, addons } : i)),
  );

export const removeGuestItem = (packageId: string): GuestCartItem[] =>
  saveGuestCart(getGuestCart().filter((i) => i.packageId !== packageId));

export const clearGuestCart = (): GuestCartItem[] => saveGuestCart([]);
