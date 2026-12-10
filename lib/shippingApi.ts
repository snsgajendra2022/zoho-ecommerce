import apiClient from "@/lib/api";
import {
  getStoreShippingAddresses,
  createStoreShippingAddress,
  StoreShippingAddress,
} from "@/lib/storefrontApi";

export interface ShippingAddress {
  addressId?: string;
  toName: string;
  name: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  stateProvinceGeoId?: string;
  postalCode: string;
  country: string;
  countryGeoId?: string;
  isDefault?: boolean;
}

export interface ShippingAddressResponse {
  ok: boolean;
  status: number;
  addresses: ShippingAddress[];
  storeSlug?: string;
  error?: string;
}

export interface CreateShippingAddressResponse {
  ok: boolean;
  status: number;
  address: ShippingAddress | null;
  storeSlug?: string;
  message?: string;
  error?: string;
}

export const shippingApi = {
  /**
   * Fetches shipping addresses.
   * If storeSlug is provided, routes to GET /storefront/{storeSlug}/shipping-address.
   * If storeSlug is omitted, falls back to legacy GET /getShippingAddress.
   */
  async getShippingAddresses(storeSlug?: string | null): Promise<ShippingAddressResponse> {
    const cleanStoreSlug = String(storeSlug || "").trim();
    if (cleanStoreSlug && cleanStoreSlug !== "default") {
      const res = await getStoreShippingAddresses(cleanStoreSlug);
      return {
        ok: res.ok,
        status: res.status,
        addresses: res.addresses as ShippingAddress[],
        storeSlug: res.storeSlug,
        error: res.error,
      };
    }

    try {
      const res = await apiClient.get("/getShippingAddress");
      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          addresses: [],
          error: "Unauthorized: Session expired",
        };
      }
      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          addresses: [],
          error: `Failed to load shipping addresses (HTTP ${res.status})`,
        };
      }
      const json = await res.json().catch(() => null);
      const list = json?.data?.addresses || json?.addresses || [];
      return {
        ok: true,
        status: 200,
        addresses: Array.isArray(list) ? list : [],
      };
    } catch (err: any) {
      console.error("shippingApi.getShippingAddresses error:", err);
      return {
        ok: false,
        status: 500,
        addresses: [],
        error: err?.message || "Network error loading shipping addresses",
      };
    }
  },

  async getAddresses(storeSlug?: string | null): Promise<ShippingAddress[]> {
    const res = await this.getShippingAddresses(storeSlug);
    return res.addresses;
  },

  /**
   * Creates a shipping address.
   * If storeSlug is provided, routes to POST /storefront/{storeSlug}/shipping-address.
   * If storeSlug is omitted, falls back to legacy POST /CreateShippingAddress.
   */
  async createShippingAddress(
    address: Partial<ShippingAddress>,
    storeSlug?: string | null
  ): Promise<CreateShippingAddressResponse> {
    const cleanStoreSlug = String(storeSlug || "").trim();
    if (cleanStoreSlug && cleanStoreSlug !== "default") {
      const res = await createStoreShippingAddress(cleanStoreSlug, address);
      return {
        ok: res.ok,
        status: res.status,
        address: res.address as ShippingAddress | null,
        storeSlug: res.storeSlug,
        message: res.message,
        error: res.error,
      };
    }

    const name = String(address.name || address.toName || "").trim();
    const toName = String(address.toName || address.name || "").trim();
    const phone = String(address.phone || "").trim().replace(/[^\d+]/g, "");
    const address1 = String(address.address1 || "").trim();
    const address2 = String(address.address2 || "").trim();
    const city = String(address.city || "").trim();
    const state = String(address.state || "").trim();
    const stateProvinceGeoId = String(address.stateProvinceGeoId || address.state || "").trim().toUpperCase();
    const postalCode = String(address.postalCode || "").trim();
    const country = String(address.country || "India").trim();
    const countryGeoId = String(address.countryGeoId || "IND").trim();

    if (!name && !toName) {
      return { ok: false, status: 400, address: null, error: "Recipient name is required" };
    }
    if (!address1) {
      return { ok: false, status: 400, address: null, error: "Address line 1 is required" };
    }
    if (!city) {
      return { ok: false, status: 400, address: null, error: "City is required" };
    }
    if (!state) {
      return { ok: false, status: 400, address: null, error: "State is required" };
    }
    if (!postalCode) {
      return { ok: false, status: 400, address: null, error: "Postal code is required" };
    }

    try {
      const payload = {
        name: name || toName,
        toName: toName || name,
        phone,
        address1,
        address2,
        city,
        state,
        stateProvinceGeoId: stateProvinceGeoId || state.toUpperCase(),
        postalCode,
        country,
        countryGeoId: countryGeoId || "IND",
      };

      const res = await apiClient.post("/CreateShippingAddress", payload);

      if (res.status === 401) {
        return {
          ok: false,
          status: 401,
          address: null,
          error: "Unauthorized: Session expired",
        };
      }
      if (!res.ok) {
        let errorMsg = `Failed to create shipping address (HTTP ${res.status})`;
        try {
          const errData = await res.json();
          errorMsg = errData.errorMessage || errData.message || errorMsg;
        } catch { }
        return {
          ok: false,
          status: res.status,
          address: null,
          error: errorMsg,
        };
      }

      const json = await res.json().catch(() => null);
      const createdAddress = json?.data?.address || json?.address || null;
      return {
        ok: true,
        status: 200,
        address: createdAddress,
        message: json?.message || "Shipping address created successfully",
      };
    } catch (err: any) {
      console.error("shippingApi.createShippingAddress error:", err);
      return {
        ok: false,
        status: 500,
        address: null,
        error: err?.message || "Network error creating shipping address",
      };
    }
  },
};

export default shippingApi;
