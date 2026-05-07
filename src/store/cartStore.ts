import { create } from "zustand";

type CartItem = {
  id: string;
  name: string;
  price: number;
  image: any;
  qty: number;
};

type CartState = {
  items: CartItem[];
  addToCart: (product: any, qty: number) => void;
  increaseQty: (id: string) => void;
  decreaseQty: (id: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;   // ← thêm mới
  getTotalItems: () => number;   // ← thêm mới (tiện dùng cho badge giỏ hàng)
};

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addToCart: (product, qty) =>
    set((state) => {
      const exist = state.items.find((i) => i.id === product.id);

      if (exist) {
        return {
          items: state.items.map((i) =>
            i.id === product.id ? { ...i, qty: i.qty + qty } : i
          ),
        };
      }

      return {
        items: [
          ...state.items,
          {
            id: product.id,
            name: product.name,
            price: product.priceNumber || 20000,
            image: product.image,
            qty,
          },
        ],
      };
    }),

  increaseQty: (id) =>
    set((state) => ({
      items: state.items.map((i) =>
        i.id === id ? { ...i, qty: i.qty + 1 } : i
      ),
    })),

  decreaseQty: (id) =>
    set((state) => ({
      items: state.items
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0),
    })),

  clearCart: () => set({ items: [] }),

  getTotalPrice: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.price * item.qty, 0);
  },

  getTotalItems: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.qty, 0);
  },
}));