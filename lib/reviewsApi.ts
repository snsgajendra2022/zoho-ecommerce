import apiClient, { handleUnauthorized } from "./api";

export interface ReviewItem {
  reviewId?: string;
  id?: string;
  rating: number;
  comment?: string;
  date?: string;
  createdAt?: string;
}

export interface OrderReviewProductItem {
  productId: string;
  productName: string;
  reviewed: boolean;
  review?: ReviewItem | null;
}

export interface OrderReviewsData {
  canReview: boolean;
  orderId: string;
  items: OrderReviewProductItem[];
}

export interface ProductReviewEntry {
  reviewId?: string;
  id?: string;
  reviewerFirstName?: string;
  rating: number;
  comment?: string;
  date?: string;
}

export interface ProductReviewsData {
  averageRating: number;
  reviewsCount: number;
  ratingCounts: Record<string, number>;
  viewIndex: number;
  viewSize: number;
  reviews: ProductReviewEntry[];
}

export interface ReviewApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  errorMessage?: string;
  shouldReload?: boolean;
  unauthorized?: boolean;
}

function extractErrorMessage(res: Response, json: any, fallback: string): string {
  if (res.status === 403 || res.status === 404) {
    return "Order or review not found";
  }
  const serverMsg =
    json?.errorMessage ||
    json?.errorDescription ||
    json?.error ||
    json?.message;
  if (typeof serverMsg === "string" && serverMsg.trim()) {
    return serverMsg.trim();
  }
  switch (res.status) {
    case 400:
      return "Invalid input. Please select a rating between 1 and 5.";
    case 409:
      return "You have already reviewed this product.";
    case 422:
      return "Order is not delivered yet.";
    default:
      return fallback;
  }
}

export async function getOrderReviews(
  orderId: string,
  redirectPath: string
): Promise<ReviewApiResult<OrderReviewsData>> {
  try {
    const res = await apiClient.get(`/orders/${encodeURIComponent(orderId)}/reviews`, {
      redirectOn401: false,
    });
    if (res.status === 401) {
      handleUnauthorized(redirectPath);
      return { ok: false, status: 401, unauthorized: true };
    }
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        errorMessage: extractErrorMessage(res, json, "Unable to load order feedback."),
      };
    }
    const data = json?.data ?? json ?? {};
    return {
      ok: true,
      status: res.status,
      data: {
        canReview: Boolean(data.canReview),
        orderId: String(data.orderId || orderId),
        items: Array.isArray(data.items) ? data.items : [],
      },
    };
  } catch {
    return {
      ok: false,
      status: 0,
      errorMessage: "Network error. Please check your connection and try again.",
    };
  }
}

export async function submitOrderReview(
  orderId: string,
  payload: { productId: string; rating: number; comment: string },
  redirectPath: string
): Promise<ReviewApiResult<any>> {
  try {
    const res = await apiClient.post(
      `/orders/${encodeURIComponent(orderId)}/reviews`,
      {
        productId: payload.productId,
        rating: payload.rating,
        comment: payload.comment,
      },
      { redirectOn401: false }
    );
    if (res.status === 401) {
      handleUnauthorized(redirectPath);
      return { ok: false, status: 401, unauthorized: true };
    }
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        shouldReload: res.status === 409,
        errorMessage: extractErrorMessage(res, json, "Could not submit review. Please try again."),
      };
    }
    return { ok: true, status: res.status, data: json?.data ?? json };
  } catch {
    return {
      ok: false,
      status: 0,
      errorMessage: "Network error. Please check your connection and try again.",
    };
  }
}

export async function updateReview(
  reviewId: string,
  payload: { rating: number; comment: string },
  redirectPath: string
): Promise<ReviewApiResult<any>> {
  try {
    const res = await apiClient.put(
      `/reviews/${encodeURIComponent(reviewId)}`,
      {
        rating: payload.rating,
        comment: payload.comment,
      },
      { redirectOn401: false }
    );
    if (res.status === 401) {
      handleUnauthorized(redirectPath);
      return { ok: false, status: 401, unauthorized: true };
    }
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        shouldReload: res.status === 409,
        errorMessage: extractErrorMessage(res, json, "Could not update review. Please try again."),
      };
    }
    return { ok: true, status: res.status, data: json?.data ?? json };
  } catch {
    return {
      ok: false,
      status: 0,
      errorMessage: "Network error. Please check your connection and try again.",
    };
  }
}

export async function getProductReviews(
  productId: string,
  viewIndex = 0,
  viewSize = 10
): Promise<ReviewApiResult<ProductReviewsData>> {
  try {
    const res = await apiClient.get(
      `/products/${encodeURIComponent(productId)}/reviews?viewIndex=${viewIndex}&viewSize=${viewSize}`,
      { redirectOn401: false, headers: { Accept: "application/json" } }
    );
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        errorMessage: extractErrorMessage(res, json, "Unable to load product reviews."),
      };
    }
    const data = json?.data ?? json ?? {};
    return {
      ok: true,
      status: res.status,
      data: {
        averageRating: Number(data.averageRating) || 0,
        reviewsCount: Number(data.reviewsCount) || 0,
        ratingCounts: data.ratingCounts && typeof data.ratingCounts === "object" ? data.ratingCounts : {},
        viewIndex: Number(data.viewIndex) || 0,
        viewSize: Number(data.viewSize) || viewSize,
        reviews: Array.isArray(data.reviews) ? data.reviews : [],
      },
    };
  } catch {
    return {
      ok: false,
      status: 0,
      errorMessage: "Network error. Unable to load reviews.",
    };
  }
}
