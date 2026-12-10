import apiClient, {
  getSellerToken,
  getSellerSlug,
  setSellerSlug,
  getSellerUserLoginId,
  getSellerUser,
} from "./api";

export interface StoreBanner {
  id: string;
  bannerId: string;
  title: string;
  name?: string;
  subtitle: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  href?: string;
  buttonText?: string;
  sequence?: number;
  sortOrder?: number;
  active?: boolean;
  isActive?: boolean;
  tag?: string;
  [key: string]: any;
}

export interface CreateBannerInput {
  title: string;
  subtitle?: string;
  imageUrl: string;
  linkUrl?: string;
  buttonText?: string;
  sequence?: number;
  active?: boolean;
  tag?: string;
}

export interface UpdateBannerInput {
  title?: string;
  subtitle?: string;
  imageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  sequence?: number;
  active?: boolean;
  tag?: string;
}

/**
 * Normalizes backend banner representation to standard StoreBanner interface
 */
export function normalizeBanner(raw: any, index: number = 0): StoreBanner {
  const bannerId = String(raw?.bannerId || raw?.id || `banner-${index}`);
  const title = String(raw?.title || raw?.name || "").trim();
  const subtitle = String(raw?.subtitle || raw?.description || "").trim();
  const imageUrl = String(
    raw?.imageUrl || raw?.image || raw?.bannerUrl || raw?.src || ""
  ).trim();
  const linkUrl = String(
    raw?.linkUrl || raw?.href || raw?.buttonLink || raw?.link || ""
  ).trim();
  const buttonText = String(raw?.buttonText || raw?.ctaText || "Shop Now").trim();
  const sequence =
    typeof raw?.sequence === "number"
      ? raw.sequence
      : typeof raw?.sortOrder === "number"
      ? raw.sortOrder
      : index + 1;
  const active =
    raw?.active !== undefined
      ? Boolean(raw.active)
      : raw?.isActive !== undefined
      ? Boolean(raw.isActive)
      : true;
  const tag = String(raw?.tag || "").trim();

  return {
    id: bannerId,
    bannerId,
    title,
    name: title,
    subtitle,
    description: subtitle,
    imageUrl,
    linkUrl,
    href: linkUrl,
    buttonText,
    sequence,
    sortOrder: sequence,
    active,
    isActive: active,
    tag,
  };
}

/**
 * Public Storefront API: Fetch banners for a given storeSlug
 * GET /storefront/{storeSlug}/banners
 */
export async function getStoreBanners(storeSlug: string): Promise<StoreBanner[]> {
  if (!storeSlug || typeof storeSlug !== "string") return [];
  const cleanSlug = storeSlug.trim();
  try {
    const res = await apiClient.get(`/storefront/${encodeURIComponent(cleanSlug)}/banners`, {
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 404) return [];
      console.warn(`[getStoreBanners] Server returned ${res.status} for slug ${cleanSlug}`);
      return [];
    }
    const json = await res.json().catch(() => null);
    const rawList =
      json?.data?.banners ||
      json?.banners ||
      (Array.isArray(json?.data) ? json.data : []) ||
      (Array.isArray(json) ? json : []);

    if (!Array.isArray(rawList)) return [];

    return rawList
      .map((item, idx) => normalizeBanner(item, idx))
      .sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
  } catch (err) {
    console.error(`[getStoreBanners] Network error for slug ${cleanSlug}:`, err);
    return [];
  }
}

/**
 * Admin API: Create a banner for the authenticated seller's store
 * POST /admin/stores/{storeSlug}/banners
 */
export async function createStoreBanner(
  storeSlug: string,
  input: CreateBannerInput
): Promise<StoreBanner> {
  if (!storeSlug) throw new Error("Store slug is required");
  const cleanSlug = storeSlug.trim();

  const payload = {
    title: input.title.trim(),
    name: input.title.trim(),
    subtitle: (input.subtitle || "").trim(),
    description: (input.subtitle || "").trim(),
    imageUrl: input.imageUrl.trim(),
    linkUrl: (input.linkUrl || "").trim(),
    href: (input.linkUrl || "").trim(),
    buttonText: (input.buttonText || "Shop Now").trim(),
    sequence: Number(input.sequence ?? 1),
    sortOrder: Number(input.sequence ?? 1),
    active: input.active !== undefined ? Boolean(input.active) : true,
    isActive: input.active !== undefined ? Boolean(input.active) : true,
    tag: (input.tag || "").trim(),
  };

  const res = await apiClient.post(
    `/admin/stores/${encodeURIComponent(cleanSlug)}/banners`,
    payload,
    { authType: "seller" }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errorMsg =
      data?.errorDescription ||
      data?.errorMessage ||
      data?.message ||
      data?.statusDescription ||
      `Failed to create banner (${res.status})`;
    throw new Error(errorMsg);
  }

  const rawBanner = data?.data?.banner || data?.banner || data?.data;
  return normalizeBanner(rawBanner, 0);
}

/**
 * Admin API: Update an existing banner for the authenticated seller's store
 * PUT /admin/stores/{storeSlug}/banners/{bannerId}
 */
export async function updateStoreBanner(
  storeSlug: string,
  bannerId: string,
  input: UpdateBannerInput
): Promise<StoreBanner> {
  if (!storeSlug) throw new Error("Store slug is required");
  if (!bannerId) throw new Error("Banner ID is required");

  const cleanSlug = storeSlug.trim();
  const cleanBannerId = bannerId.trim();

  const payload: Record<string, any> = {};
  if (input.title !== undefined) {
    payload.title = input.title.trim();
    payload.name = input.title.trim();
  }
  if (input.subtitle !== undefined) {
    payload.subtitle = input.subtitle.trim();
    payload.description = input.subtitle.trim();
  }
  if (input.imageUrl !== undefined) {
    payload.imageUrl = input.imageUrl.trim();
  }
  if (input.linkUrl !== undefined) {
    payload.linkUrl = input.linkUrl.trim();
    payload.href = input.linkUrl.trim();
  }
  if (input.buttonText !== undefined) {
    payload.buttonText = input.buttonText.trim();
  }
  if (input.sequence !== undefined) {
    payload.sequence = Number(input.sequence);
    payload.sortOrder = Number(input.sequence);
  }
  if (input.active !== undefined) {
    payload.active = Boolean(input.active);
    payload.isActive = Boolean(input.active);
  }
  if (input.tag !== undefined) {
    payload.tag = input.tag.trim();
  }

  const res = await apiClient.put(
    `/admin/stores/${encodeURIComponent(cleanSlug)}/banners/${encodeURIComponent(cleanBannerId)}`,
    payload,
    { authType: "seller" }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errorMsg =
      data?.errorDescription ||
      data?.errorMessage ||
      data?.message ||
      data?.statusDescription ||
      `Failed to update banner (${res.status})`;
    throw new Error(errorMsg);
  }

  const rawBanner = data?.data?.banner || data?.banner || data?.data;
  return normalizeBanner(rawBanner, 0);
}

/**
 * Admin API: Delete a banner for the authenticated seller's store
 * DELETE /admin/stores/{storeSlug}/banners/{bannerId}
 */
export async function deleteStoreBanner(
  storeSlug: string,
  bannerId: string
): Promise<{ success: boolean; bannerId: string }> {
  if (!storeSlug) throw new Error("Store slug is required");
  if (!bannerId) throw new Error("Banner ID is required");

  const cleanSlug = storeSlug.trim();
  const cleanBannerId = bannerId.trim();

  const res = await apiClient.delete(
    `/admin/stores/${encodeURIComponent(cleanSlug)}/banners/${encodeURIComponent(cleanBannerId)}`,
    { authType: "seller" }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const errorMsg =
      data?.errorDescription ||
      data?.errorMessage ||
      data?.message ||
      data?.statusDescription ||
      `Failed to delete banner (${res.status})`;
    throw new Error(errorMsg);
  }

  return {
    success: true,
    bannerId: cleanBannerId,
  };
}

/**
 * Resolves the authenticated seller's store slug dynamically
 * Never hardcodes any slug.
 */
export async function resolveCurrentSellerSlug(): Promise<string> {
  const cachedSlug = getSellerSlug();
  if (cachedSlug && cachedSlug !== "undefined" && cachedSlug !== "null") {
    return cachedSlug.trim();
  }

  const loginId = getSellerUserLoginId();
  const sellerUser = getSellerUser();
  const email = sellerUser?.email || (loginId.includes("@") ? loginId : "");
  const username = sellerUser?.username || "";

  try {
    const res = await apiClient.get("/sellers", { authType: "seller" });
    if (res.ok) {
      const json = await res.json().catch(() => null);
      const sellers: any[] = json?.data?.sellers || json?.sellers || [];
      const matched = sellers.find((s: any) => {
        if (!s) return false;
        const matchLoginId = loginId && (s.userLoginId === loginId || s.email === loginId);
        const matchEmail = email && (s.email === email || s.userLoginId === email);
        const matchUsername = username && (s.userLoginId === username || s.slug === username);
        return matchLoginId || matchEmail || matchUsername;
      });

      if (matched?.slug) {
        setSellerSlug(matched.slug);
        return matched.slug.trim();
      }
    }
  } catch (err) {
    console.warn("[resolveCurrentSellerSlug] Error querying /sellers:", err);
  }

  if (sellerUser?.slug) return sellerUser.slug.trim();
  if (loginId) return loginId.trim();

  return "";
}
