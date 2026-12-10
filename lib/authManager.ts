import { getSafeRedirectPath } from "./api";

export interface SellerSession {
  accessToken: string;
  userLoginId: string;
  role: string;
  storeName: string;
  slug: string;
  tokenType: string;
  expiresIn: string;
  access_token?: string;
  token_type?: string;
  expires_in?: string | number;
  partyId?: string;
  user?: any;
}

export interface UserSessionData {
  access_token: string;
  accessToken?: string;
  userLoginId: string;
  role?: string;
  user?: any;
  firstName?: string;
  lastName?: string;
  email?: string;
  username?: string;
  slug?: string;
  storeName?: string;
  token_type?: string;
  tokenType?: string;
  expires_in?: string | number;
  expiresIn?: string | number;
  partyId?: string;
}

// ─────────────────────────────────────────────────────────────
// 1. SELLER AUTHENTICATION STATE & HELPERS
// ─────────────────────────────────────────────────────────────

export function getSellerToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("seller_access_token") || null;
  }
  return null;
}

export function getSellerUserLoginId(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("seller_userLoginId") || "";
  }
  return "";
}

export function getSellerSlug(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("seller_slug") || getSellerUser()?.slug || "";
  }
  return "";
}

export function setSellerSlug(slug: string) {
  if (typeof window === "undefined") return;
  const cleanSlug = slug ? slug.trim() : "";
  if (cleanSlug) {
    localStorage.setItem("seller_slug", cleanSlug);
  } else {
    localStorage.removeItem("seller_slug");
  }
  const user = getSellerUser();
  if (user) {
    user.slug = cleanSlug;
    localStorage.setItem("seller_user", JSON.stringify(user));
  }
  window.dispatchEvent(new CustomEvent("seller-auth:change"));
}

export function getSellerStoreName(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("seller_storeName") || getSellerUser()?.storeName || "";
  }
  return "";
}

export function setSellerStoreName(storeName: string) {
  if (typeof window === "undefined") return;
  const cleanName = storeName ? storeName.trim() : "";
  if (cleanName) {
    localStorage.setItem("seller_storeName", cleanName);
  } else {
    localStorage.removeItem("seller_storeName");
  }
  const user = getSellerUser();
  if (user) {
    user.storeName = cleanName;
    localStorage.setItem("seller_user", JSON.stringify(user));
  }
  window.dispatchEvent(new CustomEvent("seller-auth:change"));
}

export function getSellerUser(): any {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem("seller_user");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function getSellerSession(): SellerSession | null {
  if (typeof window === "undefined") return null;
  const token = getSellerToken();
  if (!token) return null;
  const user = getSellerUser() || {};
  const storeName = getSellerStoreName() || user.storeName || "";
  const slug = getSellerSlug() || user.slug || "";
  const tokenType = localStorage.getItem("seller_token_type") || user.token_type || user.tokenType || "Bearer";
  const expiresIn = String(localStorage.getItem("seller_expires_in") || user.expires_in || user.expiresIn || "1800");
  const role = localStorage.getItem("seller_role") || user.role || "SELLER";
  const partyId = localStorage.getItem("seller_partyId") || user.partyId || "";
  const userLoginId = getSellerUserLoginId() || user.userLoginId || "";

  return {
    accessToken: token,
    access_token: token,
    userLoginId,
    role,
    storeName,
    slug,
    tokenType,
    token_type: tokenType,
    expiresIn,
    expires_in: expiresIn,
    partyId,
    user,
  };
}

export function isSellerAuthenticated(): boolean {
  return Boolean(getSellerToken());
}

export function setSellerSession(session: UserSessionData) {
  if (typeof window === "undefined") return;

  const token = session.access_token || session.accessToken;
  if (token) {
    localStorage.setItem("seller_access_token", token);
  }
  if (session.userLoginId) {
    localStorage.setItem("seller_userLoginId", session.userLoginId);
  }
  localStorage.setItem("seller_role", session.role || "SELLER");

  if (session.slug) {
    localStorage.setItem("seller_slug", session.slug.trim());
  }
  if (session.storeName) {
    localStorage.setItem("seller_storeName", session.storeName.trim());
  }

  const tokenType = session.token_type || session.tokenType || "Bearer";
  localStorage.setItem("seller_token_type", tokenType);

  const expiresIn = session.expires_in || session.expiresIn || "1800";
  localStorage.setItem("seller_expires_in", String(expiresIn));

  if (session.partyId) {
    localStorage.setItem("seller_partyId", session.partyId);
  }

  const userInfo = session.user || {
    userLoginId: session.userLoginId,
    email: session.email || session.userLoginId,
    username: session.username || session.userLoginId,
    firstName: session.firstName || "",
    lastName: session.lastName || "",
    role: session.role || "SELLER",
    slug: session.slug || "",
    storeName: session.storeName || "",
    partyId: session.partyId || "",
    token_type: tokenType,
    expires_in: expiresIn,
  };
  // Ensure slug and storeName are also directly on userInfo
  if (session.slug) userInfo.slug = session.slug.trim();
  if (session.storeName) userInfo.storeName = session.storeName.trim();
  if (session.partyId) userInfo.partyId = session.partyId;

  localStorage.setItem("seller_user", JSON.stringify(userInfo));

  window.dispatchEvent(new CustomEvent("seller-auth:change", { detail: session }));
}

let isHandlingSellerUnauthorized = false;

export function handleSellerUnauthorized(customRedirect?: string) {
  if (typeof window === "undefined") return;
  if (isHandlingSellerUnauthorized) return;
  isHandlingSellerUnauthorized = true;

  try {
    localStorage.removeItem("seller_access_token");
    localStorage.removeItem("seller_userLoginId");
    localStorage.removeItem("seller_role");
    localStorage.removeItem("seller_user");
    localStorage.removeItem("seller_slug");
    localStorage.removeItem("seller_storeName");
    localStorage.removeItem("seller_token_type");
    localStorage.removeItem("seller_expires_in");
    localStorage.removeItem("seller_partyId");

    window.dispatchEvent(new CustomEvent("seller-auth:unauthorized"));
    window.dispatchEvent(new CustomEvent("seller-auth:change"));

    // Prevent redirect loop if already on seller login or register
    if (
      window.location.pathname === "/admin/login" ||
      window.location.pathname === "/admin/register"
    ) {
      isHandlingSellerUnauthorized = false;
      return;
    }

    const currentPath = customRedirect || (window.location.pathname + window.location.search);
    const safeRedirect = getSafeRedirectPath(currentPath, "/admin");
    const loginUrl = `/admin/login?redirect=${encodeURIComponent(safeRedirect)}&expired=true`;

    window.location.href = loginUrl;
  } finally {
    setTimeout(() => {
      isHandlingSellerUnauthorized = false;
    }, 4000);
  }
}

export async function sellerLogout(redirectUrl: string = "/admin/login") {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem("seller_access_token");
    localStorage.removeItem("seller_userLoginId");
    localStorage.removeItem("seller_role");
    localStorage.removeItem("seller_user");
    localStorage.removeItem("seller_slug");
    localStorage.removeItem("seller_storeName");
    localStorage.removeItem("seller_token_type");
    localStorage.removeItem("seller_expires_in");
    localStorage.removeItem("seller_partyId");

    window.dispatchEvent(new CustomEvent("seller-auth:change"));
  } finally {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  }
}

// ─────────────────────────────────────────────────────────────
// 2. CUSTOMER AUTHENTICATION STATE & HELPERS
// ─────────────────────────────────────────────────────────────

/** True only for a JWT whose expiry time has passed. */
function isExpiredToken(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

export function getCustomerToken(): string | null {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token") || sessionStorage.getItem("access_token");
    if (token && isExpiredToken(token)) {
      // A dead token must not count as being signed in
      localStorage.removeItem("access_token");
      sessionStorage.removeItem("access_token");
      return null;
    }
    return token || null;
  }
  return null;
}

export function getCustomerUserLoginId(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("userLoginId") || "";
  }
  return "";
}

export function getCustomerUser(): any {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem("customer_user");
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function isCustomerAuthenticated(): boolean {
  return Boolean(getCustomerToken());
}

export function setCustomerSession(session: UserSessionData) {
  if (typeof window === "undefined") return;

  if (session.access_token) {
    localStorage.setItem("access_token", session.access_token);
  }
  if (session.userLoginId) {
    localStorage.setItem("userLoginId", session.userLoginId);
  }
  localStorage.setItem("customer_role", session.role || "CUSTOMER");

  const resolvedEmail =
    session.email ||
    session.user?.email ||
    (session.userLoginId?.includes("@") ? session.userLoginId : "");

  if (resolvedEmail) {
    localStorage.setItem("customer_email", resolvedEmail);
  }

  const userInfo = session.user || {
    userLoginId: session.userLoginId,
    email: resolvedEmail,
    username: session.username || session.userLoginId,
    firstName: session.firstName || "",
    lastName: session.lastName || "",
    role: session.role || "CUSTOMER",
  };
  localStorage.setItem("customer_user", JSON.stringify(userInfo));

  window.dispatchEvent(new CustomEvent("auth:change", { detail: session }));
}

let isHandlingCustomerUnauthorized = false;

export function handleCustomerUnauthorized(customRedirect?: string) {
  if (typeof window === "undefined") return;
  if (isHandlingCustomerUnauthorized) return;
  isHandlingCustomerUnauthorized = true;

  try {
    localStorage.removeItem("access_token");
    localStorage.removeItem("userLoginId");
    localStorage.removeItem("customer_role");
    localStorage.removeItem("customer_user");
    localStorage.removeItem("customer_email");
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("customer_email");

    // Clear next-auth cookies if present
    document.cookie = "next-auth.session-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "__Secure-next-auth.session-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    window.dispatchEvent(new CustomEvent("auth:change"));

    if (window.location.pathname.endsWith("/login") && !window.location.pathname.startsWith("/admin") || window.location.pathname.endsWith("/register")) {
      isHandlingCustomerUnauthorized = false;
      return;
    }

    const currentPath = customRedirect || (window.location.pathname + window.location.search);
    const safeRedirect = getSafeRedirectPath(currentPath, "/");
    const loginUrl = `/login?callbackUrl=${encodeURIComponent(safeRedirect)}&expired=true`;

    window.location.href = loginUrl;
  } finally {
    setTimeout(() => {
      isHandlingCustomerUnauthorized = false;
    }, 4000);
  }
}

export async function customerLogout(redirectUrl: string = "/login") {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem("access_token");
    localStorage.removeItem("userLoginId");
    localStorage.removeItem("customer_role");
    localStorage.removeItem("customer_user");
    localStorage.removeItem("customer_email");
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("customer_email");

    document.cookie = "next-auth.session-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "__Secure-next-auth.session-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

    window.dispatchEvent(new CustomEvent("auth:change"));
  } finally {
    if (redirectUrl) {
      window.location.href = redirectUrl;
    }
  }
}
