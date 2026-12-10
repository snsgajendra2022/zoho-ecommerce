/**
 * Storefront URL builders and route utilities.
 * Ensures consistent multi-seller routing where the storeSlug is the primary tenant identifier.
 */

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "assistant",
  "rest",
  "login",
  "signup",
  "register",
  "forgot-password",
  "reset-password",
  "cart",
  "checkout",
  "order-success",
  "orders",
  "invoice",
  "profile",
  "preview",
  "product",
  "shop",
  "wishlist",
  "notifications",
  "search",
  "favicon.ico",
  "images",
  "_next",
  "robots.txt",
  "sitemap.xml",
]);

export function isReservedSlug(slug: string | null | undefined): boolean {
  if (!slug) return true;
  return RESERVED_SLUGS.has(String(slug).trim().toLowerCase());
}

function cleanSlug(segment: string | null | undefined): string {
  if (!segment) return "";
  return String(segment).trim().replace(/^\/+|\/+$/g, "");
}

/**
 * Formats a store slug into a human-readable title.
 * e.g. "my-store" -> "My Store", "fashion_outlet" -> "Fashion Outlet"
 */
export function formatSlugToName(slug: string | null | undefined): string {
  if (!slug) return "";
  const cleaned = cleanSlug(slug);
  if (!cleaned) return "";
  
  // Format by words separated by hyphens or underscores
  return cleaned
    .split(/[-_]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Builds the URL for a store's public homepage.
 * e.g. buildStoreUrl("mystore") -> "/mystore"
 */
export function buildStoreUrl(storeSlug: string): string {
  const clean = cleanSlug(storeSlug);
  return clean ? `/${clean}` : "/";
}

/**
 * Builds the URL for a store's product detail page.
 * e.g. buildProductUrl("mystore", "prod-slug") -> "/mystore/product/prod-slug"
 */
export function buildProductUrl(storeSlug: string, productSlug: string): string {
  const s = cleanSlug(storeSlug);
  const p = cleanSlug(productSlug);
  if (!s) return `/product/${p}`;
  return `/${s}/product/${p}`;
}

/**
 * Builds the URL for a store's category page.
 * e.g. buildCategoryUrl("mystore", "electronics") -> "/mystore/category/electronics"
 */
export function buildCategoryUrl(storeSlug: string, categorySlug: string): string {
  const s = cleanSlug(storeSlug);
  const c = cleanSlug(categorySlug);
  if (!s) return `/shop/${c}`;
  return `/${s}/category/${c}`;
}

/**
 * Builds the URL for a store's collection page.
 * e.g. buildCollectionUrl("mystore", "summer-deals") -> "/mystore/collections/summer-deals"
 */
export function buildCollectionUrl(storeSlug: string, collectionSlug: string): string {
  const s = cleanSlug(storeSlug);
  const c = cleanSlug(collectionSlug);
  if (!s) return `/collections/${c}`;
  return `/${s}/collections/${c}`;
}

/**
 * Builds the URL for cart, routing to store-scoped cart when storeSlug is provided.
 * e.g. buildCartUrl("gajendrafashion") -> "/gajendrafashion/cart"
 * e.g. buildCartUrl() -> "/cart"
 */
export function buildCartUrl(storeSlug?: string | null): string {
  const s = cleanSlug(storeSlug);
  return s ? `/${s}/cart` : "/cart";
}

/**
 * Builds the URL for checkout, routing to store-scoped checkout when storeSlug is provided.
 * e.g. buildCheckoutUrl("gajendrafashion") -> "/gajendrafashion/checkout"
 * e.g. buildCheckoutUrl() -> "/checkout"
 */
export function buildCheckoutUrl(storeSlug?: string | null): string {
  const s = cleanSlug(storeSlug);
  return s ? `/${s}/checkout` : "/checkout";
}

/**
 * Builds the URL for order success, routing to store-scoped success page when storeSlug is provided.
 * e.g. buildOrderSuccessUrl("gajendrafashion", "123") -> "/gajendrafashion/order-success/123"
 * e.g. buildOrderSuccessUrl("gajendrafashion") -> "/gajendrafashion/order-success"
 * e.g. buildOrderSuccessUrl(null, "123") -> "/checkout/success?orderId=123"
 */
export function buildOrderSuccessUrl(storeSlug?: string | null, orderId?: string | null): string {
  const s = cleanSlug(storeSlug);
  const o = cleanSlug(orderId);
  if (s) {
    return o ? `/${s}/order-success/${o}` : `/${s}/order-success`;
  }
  return o ? `/checkout/success?orderId=${encodeURIComponent(o)}` : "/checkout/success";
}

/**
 * Builds the search URL preserving store context.
 */
export function buildSearchUrl(storeSlug?: string | null, query?: string): string {
  const s = cleanSlug(storeSlug);
  const q = query ? encodeURIComponent(query.trim()) : "";
  if (s) {
    return q ? `/${s}?search=${q}` : `/${s}`;
  }
  return q ? `/search?search=${q}` : "/search";
}
