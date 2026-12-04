import { oc } from "@orpc/contract";
import {
  addToCartSchema,
  cartOutputSchema,
  removeCartItemSchema,
  updateCartItemSchema,
} from "@repo/schemas/cart";

export const cartContract = {
  get: oc.output(cartOutputSchema),
  addItem: oc.input(addToCartSchema).output(cartOutputSchema),
  updateItem: oc.input(updateCartItemSchema).output(cartOutputSchema),
  removeItem: oc.input(removeCartItemSchema).output(cartOutputSchema),
  clear: oc.output(cartOutputSchema),
};
