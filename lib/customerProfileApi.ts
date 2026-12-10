import apiClient from "@/lib/api";

export interface CustomerProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  userLoginId?: string;
}

export interface UpdateCustomerProfileInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
}

export interface CustomerProfileResponse {
  ok: boolean;
  status: number;
  profile: CustomerProfile | null;
  message?: string;
  error?: string;
}

function normalizeCustomerProfile(raw: any): CustomerProfile {
  const source = raw?.profile || raw?.customer || raw?.user || raw || {};
  return {
    firstName: String(source?.firstName ?? "").trim(),
    lastName: String(source?.lastName ?? "").trim(),
    email: String(source?.email ?? "").trim(),
    phone: String(source?.phone ?? source?.phoneNumber ?? source?.contactNumber ?? "").trim(),
    username: String(source?.username ?? source?.userLoginId ?? "").trim(),
    userLoginId: source?.userLoginId ? String(source.userLoginId).trim() : undefined,
  };
}

function extractApiError(data: any, fallback: string): string {
  return (
    data?.errorDescription ||
    data?.errorMessage ||
    data?.message ||
    data?.statusDescription ||
    data?.error ||
    fallback
  );
}

/**
 * GET /customer/profile
 * Fetches the authenticated customer's profile.
 */
export async function getCustomerProfile(): Promise<CustomerProfileResponse> {
  try {
    const res = await apiClient.get("/customer/profile", {
      authType: "customer",
      cache: "no-store",
      redirectOn401: false,
    });

    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        profile: null,
        error: "Unauthorized: Session expired or invalid token",
      };
    }

    const json = await res.json().catch(() => null);
    const hasLogicalError =
      typeof json?.statusCode === "number" && json.statusCode >= 400;

    if (!res.ok || hasLogicalError) {
      const errMsg =
        res.status === 503 || res.status === 502
          ? "Unable to reach the profile service. Please try again later."
          : extractApiError(json, `Failed to load profile (HTTP ${res.status})`);
      return {
        ok: false,
        status: res.status,
        profile: null,
        error: errMsg,
      };
    }

    const payloadData = json?.data ?? json;
    const profile = normalizeCustomerProfile(payloadData);
    return {
      ok: true,
      status: 200,
      profile,
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      profile: null,
      error: err?.message || "Network error loading profile",
    };
  }
}

/**
 * PUT /customer/profile
 * Updates the authenticated customer's profile.
 */
export async function updateCustomerProfile(
  input: UpdateCustomerProfileInput
): Promise<CustomerProfileResponse> {
  const payload: UpdateCustomerProfileInput = {
    lastName: input.lastName.trim(),
    firstName: input.firstName.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    username: input.username.trim(),
  };

  try {
    const res = await apiClient.put("/customer/profile", payload, {
      authType: "customer",
      redirectOn401: false,
    });

    if (res.status === 401) {
      return {
        ok: false,
        status: 401,
        profile: null,
        error: "Unauthorized: Session expired or invalid token",
      };
    }

    const json = await res.json().catch(() => null);
    const hasLogicalError =
      typeof json?.statusCode === "number" && json.statusCode >= 400;

    if (!res.ok || hasLogicalError) {
      const errMsg =
        res.status === 503 || res.status === 502
          ? "Unable to reach the profile service. Please try again later."
          : extractApiError(json, `Failed to update profile (HTTP ${res.status})`);
      return {
        ok: false,
        status: res.status,
        profile: null,
        error: errMsg,
      };
    }

    const payloadData = json?.data ?? json;
    const normalized = normalizeCustomerProfile(payloadData);
    const mergedProfile: CustomerProfile = {
      firstName: normalized.firstName || payload.firstName,
      lastName: normalized.lastName || payload.lastName,
      email: normalized.email || payload.email,
      phone: normalized.phone || payload.phone,
      username: normalized.username || payload.username,
      userLoginId: normalized.userLoginId,
    };

    return {
      ok: true,
      status: 200,
      profile: mergedProfile,
      message:
        json?.successMessage ||
        json?.data?.message ||
        json?.message ||
        "Profile updated successfully.",
    };
  } catch (err: any) {
    return {
      ok: false,
      status: 500,
      profile: null,
      error: err?.message || "Network error updating profile",
    };
  }
}
