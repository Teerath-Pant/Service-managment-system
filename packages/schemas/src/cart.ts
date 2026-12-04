import { z } from "zod";

// ------------------------------------
// Input schemas
// ------------------------------------

export const addToCartSchema = z.object({
  packageId: z.uuid(),
  quantity: z.number().int().min(1).default(1),
  addonIds: z.array(z.uuid()).optional(),
});

export const updateCartItemSchema = z.object({
  cartItemId: z.uuid(),
  quantity: z.number().int().min(1).optional(),
  // When provided, replaces ALL addons for this item
  addonIds: z.array(z.uuid()).optional(),
});

export const removeCartItemSchema = z.object({
  cartItemId: z.uuid(),
});

// ------------------------------------
// Output schemas
// ------------------------------------

export const cartItemAddonOutputSchema = z.object({
  id: z.uuid(),
  addonId: z.uuid(),
  name: z.string(),
  // Decimal value serialised as a string
  price: z.string(),
});

export const cartItemOutputSchema = z.object({
  id: z.uuid(),
  packageId: z.uuid(),
  packageName: z.string(),
  basePrice: z.string(),
  discountPrice: z.string().nullable(),
  quantity: z.number().int(),
  addons: z.array(cartItemAddonOutputSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const cartOutputSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  items: z.array(cartItemOutputSchema),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// ------------------------------------
// Types
// ------------------------------------

export type AddToCartInput = z.input<typeof addToCartSchema>;
export type AddToCartParsed = z.output<typeof addToCartSchema>;

export type UpdateCartItemInput = z.input<typeof updateCartItemSchema>;
export type UpdateCartItemParsed = z.output<typeof updateCartItemSchema>;

export type RemoveCartItemInput = z.input<typeof removeCartItemSchema>;
export type RemoveCartItemParsed = z.output<typeof removeCartItemSchema>;

export type CartItemAddonOutput = z.output<typeof cartItemAddonOutputSchema>;
export type CartItemOutput = z.output<typeof cartItemOutputSchema>;
export type CartOutput = z.output<typeof cartOutputSchema>;
