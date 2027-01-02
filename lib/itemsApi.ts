import config from "./config";
import apiClient from "./api";
import type { ProductOption, ProductVariant } from "./variants";

export interface ZohoItem {
  productId: string;
  internalName?: string;
  name: string;
  description?: string;
  price: number;
  currencyUomId?: string;
  sku?: string;
  productTypeId?: string;
  item_id?: string;
  stock_on_hand?: number | string;
  rate?: number | string;
  [key: string]: any;
}

export interface GetItemsParams {
  viewSize?: string | number;
  viewIndex?: string | number;
  keyword?: string;
  organizationId?: string;
  [key: string]: any;
}

/** Optional catalogue details; only the ones that have a value are sent. */
export interface ItemDetails {
  categoryId?: string;
  imageUrl?: string;
  /** Extra gallery images (the main image is imageUrl). An empty list clears them. */
  images?: string[];
  originalPrice?: number;
  brand?: string;
  stock?: number;
  /** Size/colour variants. Leave out to keep the saved set; empty arrays remove them. */
  options?: ProductOption[];
  variants?: ProductVariant[];
  gstRate?: number;
  hsnCode?: string;
  /** This product's delivery charge; 0 is free delivery */
  shippingFee?: number;
}

function itemDetails({ categoryId, imageUrl, images, originalPrice, brand, stock, options, variants, gstRate, hsnCode, shippingFee }: ItemDetails): ItemDetails {
  return {
    ...(shippingFee !== undefined ? { shippingFee } : {}),
    ...(gstRate !== undefined ? { gstRate } : {}),
    ...(hsnCode !== undefined ? { hsnCode } : {}),
    ...(variants ? { options: options || [], variants } : {}),
    ...(categoryId ? { categoryId } : {}),
    // A bare file name (upload not finished) is not a usable image address
    ...(imageUrl && /^(https?:\/\/|\/)/.test(imageUrl) ? { imageUrl } : {}),
    ...(images ? { images: images.filter((u) => /^(https?:\/\/|\/)/.test(u)) } : {}),
    ...(originalPrice ? { originalPrice } : {}),
    ...(brand ? { brand } : {}),
    ...(stock !== undefined ? { stock } : {}),
  };
}

export interface CreateItemPayload extends ItemDetails {
  internalName: string;
  currencyUomId: string;
  productId: string;
  price: number;
  name: string;
  description: string;
  sku: string;
  productTypeId: string;
}

export interface UpdateItemPayload extends ItemDetails {
  internalName: string;
  currencyUomId: string;
  productId: string;
  price: number;
  name: string;
  description: string;
  productTypeId: string;
}

export interface ApiResponse<T = any> {
  statusCode?: number;
  statusDescription?: string;
  successMessage?: string;
  data?: T;
  error?: string;
  errorMessage?: string;
  message?: string;
  [key: string]: any;
}

function getAuthHeader(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token =
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("access_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function requestItemsApi<T = any>(
  path: string,
  method = "GET",
  body?: unknown
): Promise<T> {
  const normPath = path.startsWith("/") ? path : `/${path}`;
  const cleanPath = normPath.startsWith("/zoho/") ? normPath.replace(/^\/zoho/, "") : normPath;

  const response = await apiClient.request(cleanPath, {
    method,
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });

  if (response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    localStorage.removeItem("userLoginId");
    sessionStorage.removeItem("access_token");
    window.location.href = "/login?expired=true";
    throw new Error("Unauthorized: Your session has expired. Redirecting to login...");
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error ||
      result?.errorMessage ||
      result?.message ||
      result?.statusDescription ||
      `Request failed with status ${response.status}`
    );
  }

  if (
    typeof result?.statusCode === "number" &&
    result.statusCode !== 0 &&
    result.statusCode >= 400
  ) {
    throw new Error(
      result.errorMessage ||
      result.statusDescription ||
      result.error ||
      result.message ||
      "Items request failed"
    );
  }

  return (result?.data ?? result) as T;
}

/**
 * The backend sends the main photo as imageUrl and the extra ones as images[].
 * Screens read mainImage / image, so fill those in once, here.
 */
function withImages<T>(item: T): T {
  if (!item || typeof item !== "object") return item;
  const it: any = item;
  const main = it.imageUrl || it.mainImage || it.image || "";
  if (main) {
    it.mainImage = main;
    it.image = it.image || main;
  }
  return item;
}

export const itemsApi = {
  /**
   * GET /items
   * Query Parameters: viewSize, viewIndex, keyword, organizationId
   * -H 'accept: application/json'
   */
  async getItems(
    params?: GetItemsParams | string
  ): Promise<ZohoItem[]> {
    let queryObj: GetItemsParams = {};
    if (typeof params === "string") {
      queryObj = { organizationId: params };
    } else if (params && typeof params === "object") {
      queryObj = params;
    }

    const viewSize = String(queryObj.viewSize ?? "20");
    const viewIndex = String(queryObj.viewIndex ?? "0");
    const keyword = String(queryObj.keyword ?? "");

    const searchParams = new URLSearchParams();
    searchParams.set("viewSize", viewSize);
    searchParams.set("viewIndex", viewIndex);
    searchParams.set("keyword", keyword);
    if (queryObj.organizationId) {
      searchParams.set("organizationId", String(queryObj.organizationId));
    }

    const query = `?${searchParams.toString()}`;
    const res = await requestItemsApi<any>(`/items${query}`, "GET");
    const list = Array.isArray(res)
      ? res
      : Array.isArray(res?.items)
      ? res.items
      : Array.isArray(res?.data?.items)
      ? res.data.items
      : Array.isArray(res?.data)
      ? res.data
      : [];
    return list.map(withImages);
  },

  /**
   * POST /items
   * -H 'accept: application/json'
   * -H 'Content-Type: application/json'
   * -d '{ internalName, currencyUomId, productId, price, name, description, sku, productTypeId }'
   */
  async createItem(payload: CreateItemPayload): Promise<ApiResponse> {
    return requestItemsApi<ApiResponse>("/items", "POST", {
      internalName: payload.internalName || payload.name,
      currencyUomId: payload.currencyUomId || "INR",
      productId: payload.productId,
      price: Number(payload.price) || 0,
      name: payload.name,
      description: payload.description || "",
      sku: payload.sku || payload.productId,
      productTypeId: payload.productTypeId || "FINISHED_GOOD",
      ...itemDetails(payload),
    });
  },

  /**
   * GET /items/:productId?productId=...&productI=...
   * -H 'accept: application/json'
   */
  async getItemById(productId: string): Promise<ZohoItem> {
    const encoded = encodeURIComponent(productId);
    const query = `?productId=${encoded}&productI=${encoded}`;
    const res = await requestItemsApi<any>(`/items/${encoded}${query}`, "GET");
    return withImages((res?.item || res?.data?.item || res?.data || res) as ZohoItem);
  },

  /**
   * PUT /items/:productId
   * Parameters: productId
   * -H 'accept: application/json'
   * -H 'Content-Type: application/json'
   * -d '{ internalName, currencyUomId, productId, price, name, description, productTypeId }'
   */
  async updateItem(
    productId: string,
    payload: UpdateItemPayload
  ): Promise<ApiResponse> {
    const encoded = encodeURIComponent(productId);
    return requestItemsApi<ApiResponse>(`/items/${encoded}`, "PUT", {
      internalName: payload.internalName || payload.name,
      currencyUomId: payload.currencyUomId || "INR",
      productId: payload.productId || productId,
      price: Number(payload.price) || 0,
      name: payload.name,
      description: payload.description || "",
      productTypeId: payload.productTypeId || "FINISHED_GOOD",
      ...itemDetails(payload),
    });
  },

  /**
   * GET /products/by-category?input={"id":"...","categoryId":"..."}
   * Returns products categorized under the given category ID.
   */
  async getProductsByCategory(categoryId: string | number): Promise<any> {
    const cleanId = String(categoryId).trim();
    const inputParam = encodeURIComponent(
      JSON.stringify({
        id: cleanId,
        categoryId: cleanId,
      })
    );
    return requestItemsApi<any>(`/products/by-category?input=${inputParam}`, "GET");
  },
};

export default itemsApi;
