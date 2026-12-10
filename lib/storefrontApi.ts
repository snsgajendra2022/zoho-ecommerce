import { cache } from "react";
import apiClient from "./api";

// ── In-Memory TTL Cache (60s) to dramatically accelerate SSR and eliminate backend bottlenecks ──
interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}
const apiMemoryCache = new Map<string, CacheEntry<any>>();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds

function getFromMemoryCache<T>(key: string): T | null {
  const entry = apiMemoryCache.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.data;
  }
  return null;
}

function setToMemoryCache<T>(key: string, data: T, ttl: number = CACHE_TTL_MS): void {
  if (data === null || data === undefined) return;
  if (apiMemoryCache.size > 500) {
    const now = Date.now();
    for (const [k, v] of apiMemoryCache.entries()) {
      if (v.expiresAt <= now) apiMemoryCache.delete(k);
    }
  }
  apiMemoryCache.set(key, { data, expiresAt: Date.now() + ttl });
}

export interface StoreInfo {
  id?: string;
  sellerId?: string;
  partyId?: string;
  storeName?: string;
  slug?: string;
  status?: "ACTIVE" | "INACTIVE" | string;
  email?: string;
  name?: string;
}

export interface StoreCategory {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  source?: string;
}

export interface StoreCollection {
  id: string;
  collectionId: string;
  name: string;
  slug: string;
  description?: string;
  source?: string;
  productIds?: string[];
}

export interface StoreNavigationItem {
  label: string;
  href: string;
  type?: "home" | "category" | "collection" | string;
}

export interface StoreTheme {
  storeSlug: string;
  [key: string]: any;
}

export interface StoreLayout {
  sections: any[];
  storeSlug: string;
  published: boolean;
  [key: string]: any;
}

export interface StorefrontData {
  store?: StoreInfo;
  storeName?: string;
  slug?: string;
  theme?: StoreTheme;
  layout?: StoreLayout;
  navigation?: StoreNavigationItem[];
  categories?: StoreCategory[];
  collections?: StoreCollection[];
  featuredProducts?: any[];
  latestProducts?: any[];
  products?: any[];
  productCount?: number;
}

export interface NormalizedProduct {
  id: string;
  productId: string;
  sku: string;
  name: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  source?: string;
  syncedAt?: string | null;
  mainImage: string;
  inStock: number;
  rating: number;
  category?: {
    id: string;
    name: string;
    slug?: string;
  };
  [key: string]: any;
}

/**
 * Reusable product normalization function preserving all backend fields.
 * Safely extracts id, productId, sku, name, title, slug, description, price, source, syncedAt.
 */
export function normalizeProduct(raw: any, index: number = 0, storeSlug?: string): NormalizedProduct {
  if (!raw) {
    return {
      id: `prod-${index}`,
      productId: `prod-${index}`,
      sku: `prod-${index}`,
      name: "",
      title: "",
      slug: `prod-${index}`,
      description: "",
      price: 0,
      source: "zoho",
      syncedAt: null,
      mainImage: "",
      inStock: 1,
      rating: 0,
      storeSlug: storeSlug || "",
    };
  }

  const pid = String(raw.productId || raw.id || raw.sku || `item-${index}`).trim();
  const title = String(raw.title || raw.name || pid).trim();
  const slug = String(raw.slug || pid).trim();
  const sku = String(raw.sku || pid).trim();
  const price = typeof raw.price === "number" ? raw.price : Number(raw.rate || raw.price || 0);
  const description = typeof raw.description === "string" ? raw.description : "";
  const source = raw.source || "zoho";
  const syncedAt = raw.syncedAt || null;
  const rawImg = raw.mainImage || raw.image || raw.imageUrl || raw.image_url || "";
  const mainImage = rawImg === "/product_placeholder.jpg" ? "" : rawImg;
  const inStock = raw.inStock !== undefined
    ? (typeof raw.inStock === "number" ? raw.inStock : raw.inStock ? 1 : 0)
    : (raw.stock_on_hand !== undefined ? (Number(raw.stock_on_hand) > 0 ? 1 : 0) : 1);
  const rating = typeof raw.rating === "number" && raw.rating > 0 ? raw.rating : 0;

  let category: { id: string; name: string; slug?: string } | undefined = undefined;
  if (raw.category && typeof raw.category === "object") {
    category = {
      id: String(raw.category.id || raw.category.categoryId || raw.categoryId || "general"),
      name: String(raw.category.name || raw.category.categoryName || raw.categoryName || "Catalog"),
      slug: raw.category.slug || raw.categorySlug,
    };
  } else if (raw.categoryId || raw.categoryName || raw.categorySlug) {
    category = {
      id: String(raw.categoryId || raw.categorySlug || "general"),
      name: String(raw.categoryName || (raw.categorySlug ? String(raw.categorySlug).replace(/-/g, " ") : "Catalog")),
      slug: raw.categorySlug,
    };
  }

  return {
    ...raw,
    id: pid,
    productId: pid,
    sku,
    name: title,
    title,
    slug,
    description,
    price,
    source,
    syncedAt,
    mainImage,
    inStock,
    rating,
    category,
    storeSlug: raw.storeSlug || storeSlug || "",
  };
}

/**
 * Deduplicates product arrays using productId || id || sku as the unique key.
 */
export function deduplicateProducts(products: any[], storeSlug?: string): NormalizedProduct[] {
  const seen = new Set<string>();
  const result: NormalizedProduct[] = [];

  for (let i = 0; i < products.length; i++) {
    const raw = products[i];
    if (!raw) continue;
    const normalized = normalizeProduct(raw, i, storeSlug);
    const key = normalized.productId || normalized.id || normalized.sku;
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(normalized);
    }
  }

  return result;
}

/**
 * Fetch full storefront package from backend.
 * GET /storefront/:storeSlug
 */
export const getStorefront = cache(async (storeSlug: string): Promise<StorefrontData | null> => {
  if (!storeSlug) return null;
  const cacheKey = `storefront:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<StorefrontData>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}`);
    if (!res.ok) {
      return null;
    }
    const json = await res.json().catch(() => null);
    const data = json?.data || json;
    if (!data || !data.store) return null;

    setToMemoryCache(cacheKey, data);
    return data;
  } catch (err) {
    console.error(`Error fetching storefront for ${storeSlug}:`, err);
    return null;
  }
});

export interface SellerApiResponse {
  email?: string;
  name?: string;
  productCount?: number;
  products?: NormalizedProduct[];
  seller?: {
    slug: string;
    name: string;
    email: string;
    storeName: string;
    status: string;
    userLoginId?: string;
    partyId?: string;
    [key: string]: any;
  };
  slug?: string;
  storeName?: string;
}

/**
 * Fetch full seller details and catalog products.
 * GET /sellers/:storeSlug
 */
export const getSellerDetails = cache(async (storeSlug: string): Promise<SellerApiResponse | null> => {
  if (!storeSlug) return null;
  const cacheKey = `seller_details:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<SellerApiResponse>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/sellers/${encodeURIComponent(storeSlug)}`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const data = json?.data;
    if (!data) return null;

    const rawProducts = Array.isArray(data.products) ? data.products : [];
    const normalizedProducts = rawProducts.map(normalizeProduct);

    const result: SellerApiResponse = {
      email: data.email,
      name: data.name,
      productCount: data.productCount !== undefined ? data.productCount : normalizedProducts.length,
      products: normalizedProducts,
      seller: data.seller,
      slug: data.slug || data.seller?.slug || storeSlug,
      storeName: data.storeName || data.seller?.storeName,
    };

    setToMemoryCache(cacheKey, result);
    setToMemoryCache(`seller_products:${storeSlug.toLowerCase()}`, normalizedProducts);
    return result;
  } catch (err) {
    console.error(`Error fetching seller details for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch products from the seller API.
 * GET /sellers/:storeSlug
 */
export const getSellerProducts = cache(async (storeSlug: string): Promise<NormalizedProduct[]> => {
  if (!storeSlug) return [];
  const details = await getSellerDetails(storeSlug);
  return details?.products || [];
});

/**
 * Fetch products for a specific store.
 * GET /storefront/:storeSlug/products
 */
export const getStoreProducts = cache(async (
  storeSlug: string
): Promise<{ products: NormalizedProduct[]; productCount: number } | null> => {
  if (!storeSlug) return null;
  const cacheKey = `store_products:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<{ products: NormalizedProduct[]; productCount: number }>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}/products`);
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const data = json?.data || json;
      const list = Array.isArray(data?.products) ? data.products : Array.isArray(data) ? data : [];
      const normalized = list.map((p: any, i: number) => normalizeProduct(p, i, storeSlug));
      const result = {
        products: normalized,
        productCount: data?.productCount !== undefined ? data.productCount : normalized.length,
      };
      setToMemoryCache(cacheKey, result);
      return result;
    }

    // Fallback to seller products API
    const sellerProds = await getSellerProducts(storeSlug);
    if (sellerProds.length > 0) {
      const result = { products: sellerProds, productCount: sellerProds.length };
      setToMemoryCache(cacheKey, result);
      return result;
    }

    return null;
  } catch (err) {
    console.error(`Error fetching store products for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch a single product within a specific store context.
 * GET /storefront/:storeSlug/products/:productSlug
 */
export const getStoreProduct = cache(async (
  storeSlug: string,
  productSlug: string
): Promise<NormalizedProduct | null> => {
  if (!storeSlug || !productSlug) return null;
  const cacheKey = `store_product:${storeSlug.toLowerCase()}:${productSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<NormalizedProduct>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(
      `/storefront/${encodeURIComponent(storeSlug)}/products/${encodeURIComponent(productSlug)}`
    );
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const raw = json?.data?.product || json?.data || json?.product;
      if (raw) {
        const result = normalizeProduct(raw);
        setToMemoryCache(cacheKey, result);
        return result;
      }
    }

    // Fallback: search in seller products for this specific store
    const sellerProds = await getSellerProducts(storeSlug);
    const matched = sellerProds.find(
      (p) =>
        String(p.slug || "").toLowerCase() === productSlug.toLowerCase() ||
        String(p.productId || "").toLowerCase() === productSlug.toLowerCase() ||
        String(p.id || "").toLowerCase() === productSlug.toLowerCase()
    );
    if (matched) {
      setToMemoryCache(cacheKey, matched);
      return matched;
    }

    return null;
  } catch (err) {
    console.error(`Error fetching product ${productSlug} for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch categories for a specific store.
 * GET /storefront/:storeSlug/categories
 */
export const getStoreCategories = cache(async (storeSlug: string): Promise<StoreCategory[] | null> => {
  if (!storeSlug) return null;
  const cacheKey = `store_categories:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<StoreCategory[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}/categories`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const data = json?.data || json;
    const result = Array.isArray(data?.categories) ? data.categories : Array.isArray(data) ? data : [];
    setToMemoryCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`Error fetching categories for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch a specific category and its store products.
 * GET /storefront/:storeSlug/categories/:categorySlug
 */
export const getStoreCategory = cache(async (
  storeSlug: string,
  categorySlug: string
): Promise<{ category: StoreCategory; products: NormalizedProduct[] } | null> => {
  if (!storeSlug || !categorySlug) return null;
  const cacheKey = `store_category:${storeSlug.toLowerCase()}:${categorySlug.toLowerCase()}`;
  const cached = getFromMemoryCache<{ category: StoreCategory; products: NormalizedProduct[] }>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(
      `/storefront/${encodeURIComponent(storeSlug)}/categories/${encodeURIComponent(categorySlug)}`
    );
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const data = json?.data || json;
      const rawCat = data?.category || { slug: categorySlug, name: categorySlug.replace(/-/g, " ") };
      const rawProds = Array.isArray(data?.products) ? data.products : [];
      const result = {
        category: {
          id: rawCat.id || rawCat.categoryId || categorySlug,
          categoryId: rawCat.categoryId || rawCat.id || categorySlug,
          name: rawCat.name || categorySlug.replace(/-/g, " "),
          slug: rawCat.slug || categorySlug,
          source: rawCat.source,
        },
        products: rawProds.map(normalizeProduct),
      };
      setToMemoryCache(cacheKey, result);
      return result;
    }

    // Fallback: filter products by category from seller products
    const sellerProds = await getSellerProducts(storeSlug);
    if (sellerProds.length > 0) {
      const filtered = sellerProds.filter((p) => {
        const cat = String(p.categorySlug || p.categoryId || p.category?.slug || p.category?.name || "").toLowerCase();
        return cat.includes(categorySlug.toLowerCase()) || categorySlug.toLowerCase().includes(cat);
      });
      const result = {
        category: {
          id: categorySlug,
          categoryId: categorySlug,
          name: categorySlug.replace(/-/g, " "),
          slug: categorySlug,
        },
        products: filtered,
      };
      setToMemoryCache(cacheKey, result);
      return result;
    }
    return null;
  } catch (err) {
    console.error(`Error fetching category ${categorySlug} for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch collections for a specific store.
 * GET /storefront/:storeSlug/collections
 */
export const getStoreCollections = cache(async (storeSlug: string): Promise<StoreCollection[] | null> => {
  if (!storeSlug) return null;
  const cacheKey = `store_collections:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<StoreCollection[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}/collections`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const data = json?.data || json;
    const result = Array.isArray(data?.collections) ? data.collections : Array.isArray(data) ? data : [];
    setToMemoryCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`Error fetching collections for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch a specific collection and its store products.
 * GET /storefront/:storeSlug/collections/:collectionSlug
 */
export const getStoreCollection = cache(async (
  storeSlug: string,
  collectionSlug: string
): Promise<{ collection: StoreCollection; products: NormalizedProduct[] } | null> => {
  if (!storeSlug || !collectionSlug) return null;
  const cacheKey = `store_collection:${storeSlug.toLowerCase()}:${collectionSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<{ collection: StoreCollection; products: NormalizedProduct[] }>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(
      `/storefront/${encodeURIComponent(storeSlug)}/collections/${encodeURIComponent(collectionSlug)}`
    );
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const data = json?.data || json;
      const rawColl = data?.collection || { slug: collectionSlug, name: collectionSlug.replace(/-/g, " ") };
      const rawProds = Array.isArray(data?.products) ? data.products : [];
      const result = {
        collection: {
          id: rawColl.id || rawColl.collectionId || collectionSlug,
          collectionId: rawColl.collectionId || rawColl.id || collectionSlug,
          name: rawColl.name || collectionSlug.replace(/-/g, " "),
          slug: rawColl.slug || collectionSlug,
          description: rawColl.description,
          source: rawColl.source,
          productIds: rawColl.productIds,
        },
        products: rawProds.map(normalizeProduct),
      };
      setToMemoryCache(cacheKey, result);
      return result;
    }

    // Fallback: filter products by collection
    const sellerProds = await getSellerProducts(storeSlug);
    if (sellerProds.length > 0) {
      const filtered = sellerProds.filter((p) => {
        const coll = String(p.collectionSlug || p.collection || "").toLowerCase();
        return coll.includes(collectionSlug.toLowerCase()) || collectionSlug.toLowerCase().includes(coll);
      });
      const result = {
        collection: {
          id: collectionSlug,
          collectionId: collectionSlug,
          name: collectionSlug.replace(/-/g, " "),
          slug: collectionSlug,
        },
        products: filtered,
      };
      setToMemoryCache(cacheKey, result);
      return result;
    }
    return null;
  } catch (err) {
    console.error(`Error fetching collection ${collectionSlug} for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch published theme for a store.
 * GET /storefront/:storeSlug/theme
 */
export const getStoreTheme = cache(async (storeSlug: string): Promise<StoreTheme | null> => {
  if (!storeSlug) return null;
  const cacheKey = `store_theme:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<StoreTheme>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}/theme`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const result = json?.data?.theme || json?.data || json;
    setToMemoryCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`Error fetching theme for ${storeSlug}:`, err);
    return null;
  }
});

/**
 * Fetch published layout for a store.
 * GET /storefront/:storeSlug/layout
 */
export const getStoreLayout = cache(async (storeSlug: string): Promise<StoreLayout | null> => {
  if (!storeSlug) return null;
  const cacheKey = `store_layout:${storeSlug.toLowerCase()}`;
  const cached = getFromMemoryCache<StoreLayout>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(storeSlug)}/layout`);
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    const result = json?.data?.layout || json?.data || json;
    setToMemoryCache(cacheKey, result);
    return result;
  } catch (err) {
    console.error(`Error fetching layout for ${storeSlug}:`, err);
    return null;
  }
});

export interface SellerSummary {
  slug: string;
  name?: string;
  email?: string;
  storeName?: string;
  status?: string;
  userLoginId?: string;
  partyId?: string;
  productCount?: number;
}

/**
 * Fetch all verified sellers/stores from the platform backend.
 * GET /sellers
 */
export const getAllSellers = cache(async (): Promise<SellerSummary[]> => {
  const cacheKey = "all_sellers";
  const cached = getFromMemoryCache<SellerSummary[]>(cacheKey);
  if (cached) return cached;

  try {
    const res = await apiClient.get("/sellers");
    if (!res.ok) return [];
    const json = await res.json().catch(() => null);
    const sellers = json?.data?.sellers;
    const result = Array.isArray(sellers) ? sellers : [];
    if (result.length > 0) {
      setToMemoryCache(cacheKey, result, 120 * 1000);
    }
    return result;
  } catch (err) {
    console.error("Error fetching sellers list:", err);
    return [];
  }
});

// ══════════════════════════════════════════════════════════════════════════════
// STORE-SCOPED COMMERCE APIs (Cart, Checkout, Shipping, Place Order, Success)
// ══════════════════════════════════════════════════════════════════════════════

export interface StoreCartItem {
  orderItemSeqId?: string;
  productId: string;
  name?: string;
  quantity: number;
  price: number;
  image?: string;
  storeSlug?: string;
}

export interface StoreCartData {
  orderId?: string;
  status?: string;
  currency?: string;
  total?: number;
  storeSlug?: string;
  items: StoreCartItem[];
}

export interface StoreCartResponse {
  ok: boolean;
  status: number;
  cart: StoreCartData | null;
  storeSlug: string;
  error?: string;
  message?: string;
}

export interface StoreShippingAddress {
  addressId?: string;
  toName?: string;
  name?: string;
  phone?: string;
  address1: string;
  address2?: string;
  city: string;
  state?: string;
  stateProvinceGeoId?: string;
  postalCode: string;
  country?: string;
  countryGeoId?: string;
  isDefault?: boolean;
}

export interface StoreCheckoutData {
  storeSlug: string;
  storeName?: string;
  cart: StoreCartData;
  shippingAddresses: StoreShippingAddress[];
  shippingAddress?: StoreShippingAddress | null;
}

export interface StoreCheckoutResponse {
  ok: boolean;
  status: number;
  checkout: StoreCheckoutData | null;
  storeSlug: string;
  error?: string;
}

export interface StoreShippingAddressResponse {
  ok: boolean;
  status: number;
  addresses: StoreShippingAddress[];
  storeSlug: string;
  error?: string;
}

export interface StoreCreateShippingAddressResponse {
  ok: boolean;
  status: number;
  address: StoreShippingAddress | null;
  storeSlug: string;
  message?: string;
  error?: string;
}

export interface StorePlaceOrderInput {
  addressId?: string;
  notes?: string;
  orderNote?: string;
  name?: string;
  email?: string;
  customerName?: string;
  paymentMethod?: string;
}

export interface StorePlacedOrderData {
  orderId: string;
  status?: string;
  currency?: string;
  total?: number;
  storeSlug: string;
  items?: StoreCartItem[];
  customerName?: string;
  email?: string;
  notes?: string;
  orderDate?: string;
  shippingAddress?: StoreShippingAddress | null;
}

export interface StorePlaceOrderResponse {
  ok: boolean;
  status: number;
  order: StorePlacedOrderData | null;
  orderId?: string;
  orderSuccessPath?: string;
  storeSlug: string;
  message?: string;
  error?: string;
}

export interface StoreOrderSuccessResponse {
  ok: boolean;
  status: number;
  order: StorePlacedOrderData | null;
  storeSlug: string;
  error?: string;
}

/**
 * GET /storefront/{storeSlug}/cart
 * Fetches the authenticated customer's store-specific cart.
 */
export async function getStoreCart(storeSlug: string): Promise<StoreCartResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, cart: null, storeSlug: "", error: "Store slug is required" };
  }

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(cleanSlug)}/cart`);
    if (res.status === 401) {
      return { ok: false, status: 401, cart: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, cart: null, storeSlug: cleanSlug, error: `Failed to fetch cart (HTTP ${res.status})` };
    }
    const json = await res.json().catch(() => null);
    const cart = json?.data?.cart || json?.cart || null;
    return {
      ok: true,
      status: 200,
      cart,
      storeSlug: json?.data?.storeSlug || cleanSlug,
    };
  } catch (err: any) {
    console.error(`getStoreCart error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, cart: null, storeSlug: cleanSlug, error: err?.message || "Network error loading cart" };
  }
}

/**
 * POST /storefront/{storeSlug}/cart
 * Adds or updates a product in the store-specific cart.
 * If quantity = 0, the product line is removed.
 */
export async function updateStoreCart(
  storeSlug: string,
  productId: string,
  quantity: number
): Promise<StoreCartResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  const cleanProductId = String(productId || "").trim();
  if (!cleanSlug || !cleanProductId) {
    return { ok: false, status: 400, cart: null, storeSlug: cleanSlug, error: "Store slug and product ID are required" };
  }

  const validQty = Math.max(0, parseInt(String(quantity), 10) || 0);

  try {
    const res = await apiClient.post(`/storefront/${encodeURIComponent(cleanSlug)}/cart`, {
      productId: cleanProductId,
      quantity: validQty,
    });

    if (res.status === 401) {
      return { ok: false, status: 401, cart: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      let errMsg = `Cart update failed (HTTP ${res.status})`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed.errorDescription || parsed.errorMessage || parsed.message || parsed.error || errMsg;
      } catch {}
      return { ok: false, status: res.status, cart: null, storeSlug: cleanSlug, error: errMsg };
    }

    const json = await res.json().catch(() => null);
    const cart = json?.data?.cart || json?.cart || null;
    return {
      ok: true,
      status: 200,
      cart,
      storeSlug: json?.data?.storeSlug || cleanSlug,
      message: json?.successMessage || "Cart updated.",
    };
  } catch (err: any) {
    console.error(`updateStoreCart error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, cart: null, storeSlug: cleanSlug, error: err?.message || "Network error updating cart" };
  }
}

/**
 * Removes a product from the store-specific cart by sending quantity = 0.
 */
export async function removeStoreCartItem(storeSlug: string, productId: string): Promise<StoreCartResponse> {
  return updateStoreCart(storeSlug, productId, 0);
}

/**
 * GET /storefront/{storeSlug}/checkout
 * Loads the store-specific checkout summary and addresses.
 */
export async function getStoreCheckout(storeSlug: string): Promise<StoreCheckoutResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, checkout: null, storeSlug: "", error: "Store slug is required" };
  }

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(cleanSlug)}/checkout`);
    if (res.status === 401) {
      return { ok: false, status: 401, checkout: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, checkout: null, storeSlug: cleanSlug, error: `Failed to load checkout (HTTP ${res.status})` };
    }

    const json = await res.json().catch(() => null);
    const checkout = json?.data?.checkout || json?.checkout || null;
    return {
      ok: true,
      status: 200,
      checkout,
      storeSlug: json?.data?.storeSlug || cleanSlug,
    };
  } catch (err: any) {
    console.error(`getStoreCheckout error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, checkout: null, storeSlug: cleanSlug, error: err?.message || "Network error loading checkout" };
  }
}

/**
 * GET /storefront/{storeSlug}/shipping-address
 * Loads shipping addresses for the customer in the store context.
 */
export async function getStoreShippingAddresses(storeSlug: string): Promise<StoreShippingAddressResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, addresses: [], storeSlug: "", error: "Store slug is required" };
  }

  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(cleanSlug)}/shipping-address`);
    if (res.status === 401) {
      return { ok: false, status: 401, addresses: [], storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, addresses: [], storeSlug: cleanSlug, error: `Failed to load shipping addresses (HTTP ${res.status})` };
    }

    const json = await res.json().catch(() => null);
    const list = json?.data?.addresses || json?.addresses || [];
    return {
      ok: true,
      status: 200,
      addresses: Array.isArray(list) ? list : [],
      storeSlug: json?.data?.storeSlug || cleanSlug,
    };
  } catch (err: any) {
    console.error(`getStoreShippingAddresses error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, addresses: [], storeSlug: cleanSlug, error: err?.message || "Network error loading addresses" };
  }
}

/**
 * POST /storefront/{storeSlug}/shipping-address
 * Adds a new shipping address in the store context.
 * Required fields: address1, city, postalCode
 */
export async function createStoreShippingAddress(
  storeSlug: string,
  address: Partial<StoreShippingAddress>
): Promise<StoreCreateShippingAddressResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, address: null, storeSlug: "", error: "Store slug is required" };
  }

  const address1 = String(address.address1 || "").trim();
  const city = String(address.city || "").trim();
  const postalCode = String(address.postalCode || "").trim();

  if (!address1 || !city || !postalCode) {
    return {
      ok: false,
      status: 400,
      address: null,
      storeSlug: cleanSlug,
      error: "Address Line 1, City, and Postal Code are required",
    };
  }

  const payload = {
    toName: String(address.toName || address.name || "Customer").trim(),
    name: String(address.name || address.toName || "Customer").trim(),
    phone: String(address.phone || "").trim(),
    address1,
    address2: String(address.address2 || "").trim(),
    city,
    state: String(address.state || "").trim(),
    stateProvinceGeoId: String(address.stateProvinceGeoId || address.state || "").trim().toUpperCase(),
    postalCode,
    country: String(address.country || "India").trim(),
    countryGeoId: String(address.countryGeoId || "IND").trim(),
  };

  try {
    const res = await apiClient.post(`/storefront/${encodeURIComponent(cleanSlug)}/shipping-address`, payload);

    if (res.status === 401) {
      return { ok: false, status: 401, address: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      let errMsg = `Failed to save shipping address (HTTP ${res.status})`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed.errorDescription || parsed.errorMessage || parsed.message || parsed.error || errMsg;
      } catch {}
      return { ok: false, status: res.status, address: null, storeSlug: cleanSlug, error: errMsg };
    }

    const json = await res.json().catch(() => null);
    const createdAddress = json?.data?.address || json?.address || null;
    return {
      ok: true,
      status: 200,
      address: createdAddress,
      storeSlug: json?.data?.storeSlug || cleanSlug,
      message: json?.successMessage || "Shipping address created.",
    };
  } catch (err: any) {
    console.error(`createStoreShippingAddress error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, address: null, storeSlug: cleanSlug, error: err?.message || "Network error saving address" };
  }
}

/**
 * POST /storefront/{storeSlug}/placedorder
 * Submits the store-specific order with the authenticated customer's JWT.
 */
export async function placeStoreOrder(
  storeSlug: string,
  payload: StorePlaceOrderInput
): Promise<StorePlaceOrderResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  if (!cleanSlug) {
    return { ok: false, status: 400, order: null, storeSlug: "", error: "Store slug is required" };
  }

  const cleanPayload: Record<string, any> = {};
  if (payload.addressId) cleanPayload.addressId = String(payload.addressId).trim();
  if (payload.notes) cleanPayload.notes = String(payload.notes).trim();
  if (payload.orderNote) cleanPayload.orderNote = String(payload.orderNote).trim();
  if (payload.name) cleanPayload.name = String(payload.name).trim();
  if (payload.email) cleanPayload.email = String(payload.email).trim().toLowerCase();
  if (payload.paymentMethod) cleanPayload.paymentMethod = payload.paymentMethod;
  if (payload.customerName) cleanPayload.customerName = String(payload.customerName).trim();

  try {
    const res = await apiClient.post(`/storefront/${encodeURIComponent(cleanSlug)}/placedorder`, cleanPayload, {
      redirectOn401: false,
    });

    if (res.status === 401) {
      return { ok: false, status: 401, order: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      let errMsg = `Order placement failed (HTTP ${res.status})`;
      try {
        const parsed = JSON.parse(errText);
        errMsg = parsed.errorDescription || parsed.errorMessage || parsed.message || parsed.error || errMsg;
      } catch {}
      return { ok: false, status: res.status, order: null, storeSlug: cleanSlug, error: errMsg };
    }

    const json = await res.json().catch(() => null);
    const orderData = json?.data?.order || json?.order || null;
    const orderId = String(
      orderData?.orderId ||
      json?.orderId ||
      json?.data?.orderId ||
      orderData?.id ||
      ""
    );

    return {
      ok: true,
      status: 200,
      order: orderData,
      orderId,
      orderSuccessPath: json?.data?.orderSuccessPath || json?.orderSuccessPath,
      storeSlug: json?.data?.storeSlug || cleanSlug,
      message: json?.successMessage || (orderId ? `Order #${orderId} placed.` : "Order placed."),
    };
  } catch (err: any) {
    console.error(`placeStoreOrder error for ${cleanSlug}:`, err);
    return { ok: false, status: 500, order: null, storeSlug: cleanSlug, error: err?.message || "Network error placing order" };
  }
}

/**
 * GET /storefront/{storeSlug}/order-success/{orderId}
 * Fetches order confirmation details for the given store and order ID.
 */
export async function getStoreOrderSuccess(
  storeSlug: string,
  orderId: string
): Promise<StoreOrderSuccessResponse> {
  const cleanSlug = String(storeSlug || "").trim();
  const cleanOrderId = String(orderId || "").trim();
  if (!cleanSlug || !cleanOrderId) {
    return { ok: false, status: 400, order: null, storeSlug: cleanSlug, error: "Store slug and order ID are required" };
  }

  try {
    const res = await apiClient.get(
      `/storefront/${encodeURIComponent(cleanSlug)}/order-success/${encodeURIComponent(cleanOrderId)}`
    );

    if (res.status === 401) {
      return { ok: false, status: 401, order: null, storeSlug: cleanSlug, error: "Unauthorized: Session expired or login required" };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, order: null, storeSlug: cleanSlug, error: `Failed to load order confirmation (HTTP ${res.status})` };
    }

    const json = await res.json().catch(() => null);
    const order = json?.data?.order || json?.order || null;
    return {
      ok: true,
      status: 200,
      order,
      storeSlug: json?.data?.storeSlug || cleanSlug,
    };
  } catch (err: any) {
    console.error(`getStoreOrderSuccess error for ${cleanSlug}/${cleanOrderId}:`, err);
    return { ok: false, status: 500, order: null, storeSlug: cleanSlug, error: err?.message || "Network error loading order confirmation" };
  }
}
