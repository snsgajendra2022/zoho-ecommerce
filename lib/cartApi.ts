import apiClient from "@/lib/api";
import { apiError } from "@/lib/apiError";
import {
  getStoreCart as apiGetStoreCart,
  updateStoreCart as apiUpdateStoreCart,
  removeStoreCartItem as apiRemoveStoreCartItem,
  StoreCartData,
  StoreCartItem,
  StoreCartResponse,
} from "@/lib/storefrontApi";

export interface CartItem {
  orderItemSeqId?: string;
  productId: string;
  name: string;
  quantity: number;
  price: number;
  image?: string;
  storeSlug?: string;
}

export interface CartData {
  orderId?: string;
  status?: string;
  currency?: string;
  total?: number;
  storeSlug?: string;
  items: CartItem[];
}

export interface CartApiResponse {
  ok: boolean;
  status: number;
  cart: CartData | null;
  storeSlug?: string;
  error?: string;
  message?: string;
}

export const cartApi = {
  // Store-scoped cart helpers (Preferred architecture)
  getStoreCart: apiGetStoreCart,
  updateStoreCart: apiUpdateStoreCart,
  removeStoreCartItem: apiRemoveStoreCartItem,

  /**
   * Fetches cart. If storeSlug is provided, routes to GET /storefront/{storeSlug}/cart.
   * If storeSlug is omitted, falls back to legacy GET /cart.
   */
  async fetchCart(storeSlug?: string | null): Promise<CartApiResponse> {
    const cleanStoreSlug = String(storeSlug || "").trim();
    if (cleanStoreSlug && cleanStoreSlug !== "default") {
      const res = await apiGetStoreCart(cleanStoreSlug);
      return {
        ok: res.ok,
        status: res.status,
        cart: res.cart as CartData | null,
        storeSlug: res.storeSlug || cleanStoreSlug,
        error: res.error,
        message: res.message,
      };
    }

    try {
      const res = await apiClient.get("/cart");
      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          cart: null,
          error: "Unauthorized: Session expired or invalid token",
        };
      }
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          cart: null,
          error: `Failed to fetch cart (HTTP ${res.status})`,
        };
      }
      const json = await res.json().catch(() => null);
      const cart = json?.data?.cart || json?.cart || json?.data || null;
      return {
        ok: true,
        status: 200,
        cart,
      };
    } catch (err: any) {
      console.error("cartApi.fetchCart error:", err);
      return {
        ok: false,
        status: 500,
        cart: null,
        error: err?.message || "Network error loading cart",
      };
    }
  },

  async getCart(storeSlug?: string | null): Promise<CartData | null> {
    const res = await this.fetchCart(storeSlug);
    return res.cart;
  },

  /**
   * Adds/updates an item. If storeSlug is provided, routes to POST /storefront/{storeSlug}/cart.
   * If quantity = 0, product is removed.
   */
  async updateCart(
    item: {
      productId: string;
      quantity: number | string;
      price?: number | string;
      name?: string;
      storeSlug?: string;
    },
    explicitStoreSlug?: string | null
  ): Promise<CartApiResponse> {
    const cleanStoreSlug = String(explicitStoreSlug || item.storeSlug || "").trim();
    const cleanId = String(item.productId || "").trim();
    if (!cleanId) {
      return {
        ok: false,
        status: 400,
        cart: null,
        error: "Product ID is required",
      };
    }

    const parsedQty = parseInt(String(item.quantity ?? "1"), 10);
    if (isNaN(parsedQty) || parsedQty < 0) {
      return {
        ok: false,
        status: 400,
        cart: null,
        error: "Quantity must be a non-negative integer",
      };
    }

    // Use store-scoped endpoint if storeSlug is present
    if (cleanStoreSlug && cleanStoreSlug !== "default") {
      const res = await apiUpdateStoreCart(cleanStoreSlug, cleanId, parsedQty);
      return {
        ok: res.ok,
        status: res.status,
        cart: res.cart as CartData | null,
        storeSlug: res.storeSlug || cleanStoreSlug,
        error: res.error,
        message: res.message,
      };
    }

    // Legacy fallback
    try {
      const payload = {
        quantity: String(parsedQty),
        productId: cleanId,
        price: item.price != null ? String(item.price) : "0.00",
        name: item.name ? String(item.name).trim() : "",
      };

      const res = await apiClient.post("/cart", payload);
      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          cart: null,
          error: "Unauthorized: Please log in again",
        };
      }
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          cart: null,
          error: await apiError(res, `Cart update failed (HTTP ${res.status})`),
        };
      }
      const json = await res.json().catch(() => null);
      const cart = json?.data?.cart || json?.cart || json?.data || null;
      return {
        ok: true,
        status: 200,
        cart,
      };
    } catch (err: any) {
      console.error("cartApi.updateCart error:", err);
      return {
        ok: false,
        status: 500,
        cart: null,
        error: err?.message || "Network error updating cart",
      };
    }
  },

  async addToCart(
    item: {
      productId: string;
      quantity: number | string;
      price?: number | string;
      name?: string;
      storeSlug?: string;
    },
    storeSlug?: string | null
  ): Promise<CartApiResponse> {
    return this.updateCart(item, storeSlug);
  },

  async clearCart(storeSlug?: string | null): Promise<boolean> {
    const cleanStoreSlug = String(storeSlug || "").trim();
    if (cleanStoreSlug && cleanStoreSlug !== "default") {
      // In the new architecture, emptying items or checking out clears the store cart
      return true;
    }
    try {
      const res = await apiClient.delete("/cart");
      return res.ok;
    } catch (err) {
      console.error("cartApi.clearCart error:", err);
      return false;
    }
  },
};

export default cartApi;
