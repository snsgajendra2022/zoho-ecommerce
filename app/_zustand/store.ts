import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ProductInCart = {
  id: string;
  title: string;
  price: number;
  image: string;
  amount: number;
  storeSlug?: string;
  sellerId?: string;
  slug?: string;
  attributes?: Record<string, string>;
  parentProductId?: string;
};

export type State = {
  products: ProductInCart[];
  allQuantity: number;
  total: number;
  activeStoreSlug: string | null;
  getStoreProducts: (storeSlug?: string | null) => ProductInCart[];
  getStoreTotal: (storeSlug?: string | null) => number;
  getStoreQuantity: (storeSlug?: string | null) => number;
};

export type Actions = {
  setActiveStoreSlug: (slug: string | null) => void;
  addToCart: (newProduct: ProductInCart, storeSlug?: string) => void;
  removeFromCart: (id: string, storeSlug?: string) => void;
  updateCartAmount: (id: string, quantity: number, storeSlug?: string) => void;
  calculateTotals: (storeSlug?: string) => void;
  clearCart: () => void;
  clearStoreCart: (storeSlug: string) => void;
  setCartItems: (items: ProductInCart[], storeSlug?: string) => void;
};

export const useProductStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      products: [],
      allQuantity: 0,
      total: 0,
      activeStoreSlug: null,

      setActiveStoreSlug: (slug) => {
        set({ activeStoreSlug: slug ? slug.trim().toLowerCase() : null });
        get().calculateTotals(slug || undefined);
      },

      getStoreProducts: (storeSlug) => {
        const state = get();
        if (!storeSlug) return state.products;
        const target = storeSlug.trim().toLowerCase();
        return state.products.filter(
          (p) => !p.storeSlug || p.storeSlug.toLowerCase() === target
        );
      },

      getStoreTotal: (storeSlug) => {
        const prods = get().getStoreProducts(storeSlug);
        return prods.reduce((acc, p) => acc + (Number(p.price) || 0) * (p.amount || 1), 0);
      },

      getStoreQuantity: (storeSlug) => {
        const prods = get().getStoreProducts(storeSlug);
        return prods.reduce((acc, p) => acc + (p.amount || 1), 0);
      },

      setCartItems: (items, storeSlug) => {
        const normalizedSlug = storeSlug ? storeSlug.trim().toLowerCase() : null;
        set((state) => {
          let updatedProducts: ProductInCart[];
          if (normalizedSlug) {
            // Keep items from other stores, update items for this store
            const otherStoreItems = state.products.filter(
              (p) => p.storeSlug && p.storeSlug.toLowerCase() !== normalizedSlug
            );
            const taggedItems = items.map((it) => ({
              ...it,
              storeSlug: it.storeSlug || normalizedSlug,
            }));
            updatedProducts = [...otherStoreItems, ...taggedItems];
          } else {
            updatedProducts = items;
          }

          let amount = 0;
          let total = 0;
          const activeSlug = normalizedSlug || state.activeStoreSlug;
          const relevantItems = activeSlug
            ? updatedProducts.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === activeSlug)
            : updatedProducts;

          relevantItems.forEach((item) => {
            amount += item.amount;
            total += item.amount * (Number(item.price) || 0);
          });

          return {
            products: updatedProducts,
            activeStoreSlug: normalizedSlug || state.activeStoreSlug,
            allQuantity: amount,
            total: total,
          };
        });
      },

      addToCart: (newProduct, storeSlug) => {
        const targetSlug = (storeSlug || newProduct.storeSlug || "").trim().toLowerCase();
        set((state) => {
          const productWithStore: ProductInCart = {
            ...newProduct,
            storeSlug: targetSlug || newProduct.storeSlug || undefined,
          };

          const existingIndex = state.products.findIndex(
            (item) =>
              item.id === productWithStore.id &&
              (!targetSlug || !item.storeSlug || item.storeSlug.toLowerCase() === targetSlug)
          );

          let nextProducts: ProductInCart[];
          if (existingIndex === -1) {
            nextProducts = [...state.products, productWithStore];
          } else {
            nextProducts = state.products.map((item, idx) => {
              if (idx === existingIndex) {
                return { ...item, amount: item.amount + productWithStore.amount };
              }
              return item;
            });
          }

          const active = targetSlug || state.activeStoreSlug;
          const relevant = active
            ? nextProducts.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === active)
            : nextProducts;

          let amount = 0;
          let total = 0;
          relevant.forEach((p) => {
            amount += p.amount;
            total += p.amount * (Number(p.price) || 0);
          });

          return {
            products: nextProducts,
            activeStoreSlug: targetSlug || state.activeStoreSlug,
            allQuantity: amount,
            total,
          };
        });
      },

      removeFromCart: (id, storeSlug) => {
        const targetSlug = storeSlug ? storeSlug.trim().toLowerCase() : null;
        set((state) => {
          const nextProducts = state.products.filter((p) => {
            if (p.id !== id) return true;
            if (targetSlug && p.storeSlug && p.storeSlug.toLowerCase() !== targetSlug) {
              return true;
            }
            return false;
          });

          const active = targetSlug || state.activeStoreSlug;
          const relevant = active
            ? nextProducts.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === active)
            : nextProducts;

          let amount = 0;
          let total = 0;
          relevant.forEach((p) => {
            amount += p.amount;
            total += p.amount * (Number(p.price) || 0);
          });

          return {
            products: nextProducts,
            allQuantity: amount,
            total,
          };
        });
      },

      updateCartAmount: (id, amount, storeSlug) => {
        const targetSlug = storeSlug ? storeSlug.trim().toLowerCase() : null;
        set((state) => {
          const nextProducts = state.products.map((p) => {
            const matchesId = p.id === id;
            const matchesStore = !targetSlug || !p.storeSlug || p.storeSlug.toLowerCase() === targetSlug;
            if (matchesId && matchesStore) {
              return { ...p, amount: Math.max(1, amount) };
            }
            return p;
          });

          const active = targetSlug || state.activeStoreSlug;
          const relevant = active
            ? nextProducts.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === active)
            : nextProducts;

          let qty = 0;
          let total = 0;
          relevant.forEach((p) => {
            qty += p.amount;
            total += p.amount * (Number(p.price) || 0);
          });

          return {
            products: nextProducts,
            allQuantity: qty,
            total,
          };
        });
      },

      calculateTotals: (storeSlug) => {
        set((state) => {
          const active = storeSlug
            ? storeSlug.trim().toLowerCase()
            : state.activeStoreSlug;

          const relevant = active
            ? state.products.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === active)
            : state.products;

          let amount = 0;
          let total = 0;
          relevant.forEach((item) => {
            amount += item.amount;
            total += item.amount * (Number(item.price) || 0);
          });

          return {
            allQuantity: amount,
            total,
          };
        });
      },

      clearCart: () => {
        set((state) => {
          if (state.activeStoreSlug) {
            // Clear only items for active store
            const remaining = state.products.filter(
              (p) => p.storeSlug && p.storeSlug.toLowerCase() !== state.activeStoreSlug
            );
            return {
              products: remaining,
              allQuantity: 0,
              total: 0,
            };
          }
          return {
            products: [],
            allQuantity: 0,
            total: 0,
          };
        });
      },

      clearStoreCart: (storeSlug: string) => {
        const target = storeSlug.trim().toLowerCase();
        set((state) => {
          const remaining = state.products.filter(
            (p) => !p.storeSlug || p.storeSlug.toLowerCase() !== target
          );
          const active = state.activeStoreSlug;
          const relevant = active
            ? remaining.filter((p) => !p.storeSlug || p.storeSlug.toLowerCase() === active)
            : remaining;

          let amount = 0;
          let total = 0;
          relevant.forEach((p) => {
            amount += p.amount;
            total += p.amount * (Number(p.price) || 0);
          });

          return {
            products: remaining,
            allQuantity: amount,
            total,
          };
        });
      },
    }),
    {
      name: "products-storage",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
