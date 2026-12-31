import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = { dishId: string; quantity: number };

type State = {
  items: CartLine[];
  wishlist: string[];
  add: (dishId: string, quantity?: number) => void;
  setQuantity: (dishId: string, quantity: number) => void;
  clear: () => void;
  toggleWish: (dishId: string) => void;
};

const clamp = (n: number) => Math.min(99, Math.max(0, Math.floor(n)));

/** Cart and wishlist saved on the device. Only IDs and quantities: prices come from the server. */
export const useCart = create<State>()(
  persist(
    (set) => ({
      items: [],
      wishlist: [],
      add: (dishId, quantity = 1) =>
        set((s) => {
          const found = s.items.find((i) => i.dishId === dishId);
          return {
            items: found
              ? s.items.map((i) => (i.dishId === dishId ? { ...i, quantity: clamp(i.quantity + quantity) } : i))
              : [...s.items, { dishId, quantity: clamp(quantity) }],
          };
        }),
      setQuantity: (dishId, quantity) =>
        set((s) => ({
          items: clamp(quantity) === 0
            ? s.items.filter((i) => i.dishId !== dishId)
            : s.items.map((i) => (i.dishId === dishId ? { ...i, quantity: clamp(quantity) } : i)),
        })),
      clear: () => set({ items: [] }),
      toggleWish: (dishId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(dishId) ? s.wishlist.filter((x) => x !== dishId) : [...s.wishlist, dishId],
        })),
    }),
    { name: "home-cho-cart" }
  )
);
