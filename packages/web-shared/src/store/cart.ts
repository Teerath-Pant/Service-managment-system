// import { create } from "zustand";
// import type { ServiceOption } from "@/lib/dummy_data";

// export interface CartItem extends ServiceOption {
//   quantity: number;
// }

export const cartStore = 5

// interface CartState {
//   items: CartItem[];
//   addItem: (item: ServiceOption) => void;
//   removeItem: (id: string) => void;
//   updateQuantity: (id: string, quantity: number) => void;
//   clearCart: () => void;
//   getCartTotal: () => number;
//   getCartCount: () => number;
// }

// export const useCartStore = create<CartState>((set, get) => ({
//   items: [],

//   addItem: (item) => {
//     set((state) => {
//       const existingItem = state.items.find((i) => i.id === item.id);
//       if (existingItem) {
//         return {
//           items: state.items.map((i) =>
//             i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
//           ),
//         };
//       }
//       return { items: [...state.items, { ...item, quantity: 1 }] };
//     });
//   },

//   removeItem: (id) => {
//     set((state) => ({
//       items: state.items.filter((i) => i.id !== id),
//     }));
//   },

//   updateQuantity: (id, quantity) => {
//     set((state) => ({
//       items: state.items.map((i) =>
//         i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i
//       ).filter(i => i.quantity > 0),
//     }));
//   },

//   clearCart: () => {set({ items: [] })},

//   getCartTotal: () => {
//     return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
//   },

//   getCartCount: () => {
//     return get().items.reduce((count, item) => count + item.quantity, 0);
//   },
// }));