import config from "./config";
import apiClient from "./api";

export interface ZohoSyncResponse<T = any> {
  statusCode?: number;
  statusDescription?: string;
  successMessage?: string;
  data?: T;
  message?: string;
  error?: string;
  errorMessage?: string;
  savedCount?: number;
  categories?: any[];
  products?: any[];
  [key: string]: any;
}

export function getStoredZohoOrganizationId(): string {
  if (typeof window === "undefined") return "";
  const direct = localStorage.getItem("zoho_organization_id");
  if (direct) return direct;

  try {
    const rawList = localStorage.getItem("zoho_organizations");
    if (rawList) {
      const list = JSON.parse(rawList);
      if (Array.isArray(list) && list.length > 0) {
        return list[0]?.organization_id || list[0]?.id || "";
      }
    }
  } catch {
    // ignore
  }

  return "";
}

export function setStoredZohoOrganizationId(orgId: string): void {
  if (typeof window === "undefined") return;
  if (orgId) {
    localStorage.setItem("zoho_organization_id", orgId);
  }
}

export async function zohoRequest<T = any>(
  path: string,
  method = "GET",
  body?: unknown
): Promise<T> {
  let normPath = path.startsWith("/") ? path : `/${path}`;

  // Normalize endpoints that belong under /zoho/ namespace
  if (
    normPath === "/status" ||
    normPath === "/organizations" ||
    normPath === "/organizations/sync" ||
    normPath === "/connect" ||
    normPath === "/disconnect" ||
    normPath === "/sync"
  ) {
    normPath = `/zoho${normPath}`;
  }

  const response = await apiClient.request(normPath, {
    method,
    body: body !== undefined ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });

  if (response.status === 401) {
    if (normPath.includes("/status")) {
      return { connected: false } as T;
    }
    throw new Error("Zoho authorization required. Please reconnect your account.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data?.error ||
      data?.errorMessage ||
      data?.message ||
      data?.statusDescription ||
      `Zoho Commerce request failed with status ${response.status}`
    );
  }

  if (typeof data?.statusCode === "number" && data.statusCode !== 0 && data.statusCode >= 400) {
    throw new Error(
      data.errorMessage ||
      data.statusDescription ||
      data.error ||
      data.message ||
      "Zoho Commerce request failed"
    );
  }

  return (data?.data ?? data) as T;
}

/**
 * POST /zoho/categories/sync
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { organizationId: string }
 */
export async function syncZohoCategories(organizationId?: string): Promise<ZohoSyncResponse> {
  const orgId = organizationId || getStoredZohoOrganizationId();
  return zohoRequest<ZohoSyncResponse>("/zoho/categories/sync", "POST", {
    organizationId: orgId,
  });
}

/**
 * POST /zoho/products/sync
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { organizationId: string }
 */
export async function syncZohoProducts(organizationId?: string): Promise<ZohoSyncResponse> {
  const orgId = organizationId || getStoredZohoOrganizationId();
  return zohoRequest<ZohoSyncResponse>("/zoho/products/sync", "POST", {
    organizationId: orgId,
  });
}

/**
 * POST /collections/sync
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { organizationId: string }
 */
export async function syncZohoCollections(organizationId?: string): Promise<ZohoSyncResponse> {
  const orgId = organizationId || getStoredZohoOrganizationId();
  return zohoRequest<ZohoSyncResponse>("/collections/sync", "POST", {
    organizationId: orgId,
  });
}

/**
 * POST /orders/sync
 * Headers: Accept: application/json, Content-Type: application/json
 * Body: { organizationId: string }
 */
export async function syncZohoOrders(organizationId?: string): Promise<ZohoSyncResponse> {
  const orgId = organizationId || getStoredZohoOrganizationId();
  return zohoRequest<ZohoSyncResponse>("/orders/sync", "POST", {
    organizationId: orgId,
  });
}

export default {
  zohoRequest,
  syncZohoCategories,
  syncZohoProducts,
  syncZohoCollections,
  syncZohoOrders,
  getStoredZohoOrganizationId,
  setStoredZohoOrganizationId,
};
