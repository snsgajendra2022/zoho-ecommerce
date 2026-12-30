import config, { REST_API_URL } from './config';
import {
  getSellerToken,
  handleSellerUnauthorized,
  getCustomerToken,
  handleCustomerUnauthorized,
} from './authManager';

export * from './authManager';

export function getAuthToken(): string | null {
  return getCustomerToken();
}

export function getSafeRedirectPath(targetUrl?: string | null, fallback: string = "/"): string {
  if (!targetUrl || typeof targetUrl !== "string") return fallback;
  const trimmed = targetUrl.trim();
  // Ensure it's a relative path starting with a single '/'
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("://") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}

export function handleUnauthorized(customRedirect?: string) {
  handleCustomerUnauthorized(customRedirect);
}

function headersToRecord(headers?: HeadersInit): Record<string, string> {
  const result: Record<string, string> = {};
  if (!headers) return result;

  if (typeof Headers !== "undefined" && headers instanceof Headers) {
    headers.forEach((value, key) => {
      result[key] = value;
    });
    return result;
  }

  if (Array.isArray(headers)) {
    for (const [key, value] of headers) {
      result[key] = value;
    }
    return result;
  }

  for (const [key, value] of Object.entries(headers as Record<string, string>)) {
    if (value !== undefined) result[key] = String(value);
  }
  return result;
}

export interface ApiRequestOptions extends RequestInit {
  redirectOn401?: boolean;
  authType?: 'seller' | 'customer';
}

export const apiClient = {
  baseUrl: REST_API_URL,
  
  async request(endpoint: string, options: ApiRequestOptions = {}): Promise<Response> {
    const isBrowser = typeof window !== "undefined";
    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    // Strip leading /api prefix if present so every request routes to the REST backend
    const restPath = cleanEndpoint.startsWith("/api/")
      ? cleanEndpoint.replace(/^\/api/, "")
      : cleanEndpoint === "/api"
      ? ""
      : cleanEndpoint;

    // Start point for all API calls is REST_API_URL (https://192.168.1.42:8443/rest).
    // In the browser, requests are routed through /rest/... which proxies to https://192.168.1.42:8443/rest/
    // On the server side, requests call https://192.168.1.42:8443/rest/ directly.
    const base = REST_API_URL.replace(/\/+$/, "");

    let url: string;
    if (restPath.startsWith("http://") || restPath.startsWith("https://")) {
      url = restPath;
    } else if (isBrowser) {
      url = restPath.startsWith("/rest") ? restPath : `/rest${restPath}`;
    } else if (restPath.startsWith("/rest")) {
      const rootBase = base.replace(/\/rest$/, "");
      url = `${rootBase}${restPath}`;
    } else {
      url = `${base}${restPath}`;
    }
    
    // Determine whether this is a seller-facing or customer-facing request
    const isSeller =
      options?.authType === 'seller' ||
      cleanEndpoint.includes("/seller/") ||
      cleanEndpoint.includes("/sellers/") ||
      cleanEndpoint.includes("/admin/") ||
      (isBrowser && window.location.pathname.startsWith("/admin"));

    const token = isSeller ? (getSellerToken() || getCustomerToken()) : getCustomerToken();
    const authHeaders: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};

    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    const defaultHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...authHeaders,
    };
    if (!isFormData) {
      defaultHeaders['Content-Type'] = 'application/json';
    }

    // Merge caller headers on top of auth defaults. Spreading `options` into fetch
    // must not replace this object, or `headers: {}` on file uploads drops the token.
    const mergedHeaders: Record<string, string> = {
      ...defaultHeaders,
      ...headersToRecord(options.headers),
    };
    if (isFormData) {
      for (const key of Object.keys(mergedHeaders)) {
        if (key.toLowerCase() === "content-type") {
          delete mergedHeaders[key];
        }
      }
    }

    const {
      headers: _headers,
      redirectOn401: _redirectOn401,
      authType: _authType,
      ...fetchOptions
    } = options;

    const defaultOptions: RequestInit = {
      // keepalive bodies are capped at 64KB, which is too small for image uploads.
      keepalive: !isFormData,
      headers: mergedHeaders,
    };
    
    try {
      // Keep under the /rest proxy timeout so hung backends fail quickly in the UI.
      const send = async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), isFormData ? 30000 : 12000);
        try {
          return await fetch(url, {
            ...defaultOptions,
            ...fetchOptions,
            headers: mergedHeaders,
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timeoutId);
        }
      };
      let res: Response;
      try {
        res = await send();
      } catch (err) {
        // A read cut short by a page refresh or a slow first compile: try once more.
        // Writes are never repeated.
        const method = String(options?.method || "GET").toUpperCase();
        if (method !== "GET") throw err;
        res = await send();
      }

      // Centralized 401 / Expired Token Handling
      const isAuthEndpoint =
        cleanEndpoint.includes("/auth/login") ||
        cleanEndpoint.includes("/auth/register") ||
        cleanEndpoint.includes("/auth/signup") ||
        cleanEndpoint.includes("/auth/seller/login") ||
        cleanEndpoint.includes("/auth/seller/signup");

      if (
        res.status === 401 &&
        !isAuthEndpoint &&
        isBrowser &&
        options?.redirectOn401 !== false
      ) {
        if (isSeller) {
          handleSellerUnauthorized();
        } else {
          handleCustomerUnauthorized();
        }
      }

      return res;
    } catch {
      return {
        ok: false,
        status: 503,
        json: async () => ({ error: "Service unavailable" }),
        text: async () => "Service unavailable",
      } as unknown as Response;
    }
  },
  
  // Convenience methods
  get: (endpoint: string, options?: ApiRequestOptions) => 
    apiClient.request(endpoint, { ...options, method: 'GET' }),
    
  post: (endpoint: string, data?: any, options?: ApiRequestOptions) => {
    const isBodyAlreadySet = options?.body !== undefined;
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    return apiClient.request(endpoint, {
      ...options,
      method: 'POST',
      body: isBodyAlreadySet
        ? options!.body
        : isFormData
        ? data
        : data !== undefined
        ? typeof data === 'string'
          ? data
          : JSON.stringify(data)
        : undefined,
    });
  },
    
  put: (endpoint: string, data?: any, options?: ApiRequestOptions) => {
    const isBodyAlreadySet = options?.body !== undefined;
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    return apiClient.request(endpoint, {
      ...options,
      method: 'PUT',
      body: isBodyAlreadySet
        ? options!.body
        : isFormData
        ? data
        : data !== undefined
        ? typeof data === 'string'
          ? data
          : JSON.stringify(data)
        : undefined,
    });
  },

  patch: (endpoint: string, data?: any, options?: ApiRequestOptions) => {
    const isBodyAlreadySet = options?.body !== undefined;
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    return apiClient.request(endpoint, {
      ...options,
      method: 'PATCH',
      body: isBodyAlreadySet
        ? options!.body
        : isFormData
        ? data
        : data !== undefined
        ? typeof data === 'string'
          ? data
          : JSON.stringify(data)
        : undefined,
    });
  },
    
  delete: (endpoint: string, options?: ApiRequestOptions) => 
    apiClient.request(endpoint, { ...options, method: 'DELETE' }),
};

/**
 * Centralized API fetch helper (Requirement 8)
 * Ensures every REST call resolves to REST_API_URL
 */
export async function apiFetch(endpoint: string, options?: RequestInit): Promise<Response> {
  return apiClient.request(endpoint, options);
}

export async function authLogout() {
  try {
    const token = getAuthToken();
    const userLoginId = typeof window !== "undefined" ? localStorage.getItem("userLoginId") : null;
    if (token || userLoginId) {
      await apiClient.post("/auth/logout", { userLoginId, access_token: token }).catch(() => null);
    }
  } finally {
    if (typeof window !== "undefined") {
      localStorage.removeItem("access_token");
      localStorage.removeItem("userLoginId");
      sessionStorage.removeItem("access_token");
    }
  }
}

export default apiClient;
