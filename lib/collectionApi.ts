import config from "./config";
import apiClient, { getAuthToken } from "./api";
import { getStoredZohoOrganizationId } from "./zohoApi";

export interface CollectionItem {
  id?: string;
  collectionId?: string;
  name: string;
  collectionName?: string;
  handle?: string;
  description?: string;
  itemCount?: number | string;
  productCount?: number | string;
  status?: string;
  [key: string]: any;
}

export interface CreateCollectionInput {
  name: string;
  description?: string;
  handle?: string;
  collectionName?: string;
}

/**
 * Resilient request helper for collection operations across:
 * 1. Next.js internal API route (/api/collections...)
 * 2. Rewritten route (/collections...)
 * 3. OFBiz direct REST base (${restBase}/collections...)
 */
export async function collectionRequest<T = any>(
  path: string,
  method = "GET",
  body?: unknown
): Promise<T> {
  const normPath = path.startsWith("/") ? path : `/${path}`;

  const response = await apiClient.request(normPath, {
    method,
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });

  if (response.status === 401 && typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    localStorage.removeItem("userLoginId");
    sessionStorage.removeItem("access_token");
    window.location.href = "/login?expired=true";
    throw new Error("Unauthorized: Session expired");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.errorMessage ||
      data?.message ||
      data?.statusDescription ||
      `Request failed with status ${response.status}`
    );
  }

  return (data?.data ?? data) as T;
}

/**
 * GET /collections
 * Returns the list of collections from Zoho Commerce / OFBiz
 */
export async function getCollections(): Promise<CollectionItem[]> {
  const res = await collectionRequest<any>("/collections", "GET");

  let list: any[] = [];
  if (Array.isArray(res?.data?.collections)) {
    list = res.data.collections;
  } else if (Array.isArray(res?.collections)) {
    list = res.collections;
  } else if (Array.isArray(res?.data)) {
    list = res.data;
  } else if (Array.isArray(res)) {
    list = res;
  }

  return list.map((item, idx) => {
    if (typeof item === "string") {
      return {
        id: item,
        name: item,
        collectionName: item,
        handle: item.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        description: "",
        itemCount: "Active",
      };
    }
    const name = item.name || item.collectionName || item.title || `Collection ${idx + 1}`;
    const handle = item.handle || item.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    return {
      id: item.collectionId || item.id || handle || `col-${idx}`,
      collectionId: item.collectionId || item.id,
      name,
      collectionName: item.collectionName || name,
      handle,
      description: item.description || "",
      itemCount: item.itemCount || item.productCount || (item.source === "zoho" ? "Zoho Synced" : "Active"),
      status: item.status || "ACTIVE",
      source: item.source || "normal",
      url: item.url || "",
      organizationId: item.organizationId || "",
    };
  });
}

/**
 * POST /collections
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { name, description, handle, collectionName }
 */
export async function createCollection(input: CreateCollectionInput): Promise<any> {
  const name = (input.name || input.collectionName || "").trim();
  const collectionName = (input.collectionName || name).trim();
  const description = (input.description || "").trim();
  const handle = (
    input.handle || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  ).trim();

  const payload = {
    name,
    description,
    handle,
    collectionName,
  };

  return collectionRequest<any>("/collections", "POST", payload);
}

/**
 * POST /collections/sync
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { organizationId: string }
 */
export async function syncCollections(organizationId?: string): Promise<any> {
  const orgId = organizationId || getStoredZohoOrganizationId();
  return collectionRequest<any>("/collections/sync", "POST", {
    organizationId: orgId,
  });
}

export default {
  getCollections,
  createCollection,
  syncCollections,
  collectionRequest,
};
