// *********************
// Role of the component: Single product tabs
// Name of the component: ProductTabs.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { formatCategoryName } from "@/utils/categoryFormating";
import { sanitize, sanitizeHtml } from "@/lib/sanitize";
import { FiStar, FiCheck } from "react-icons/fi";
import { getProductReviews, type ProductReviewEntry } from "@/lib/reviewsApi";

const PAGE_SIZE = 10;

const ProductTabs = ({ product }: { product: any }) => {
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "reviews">("desc");
  const productId = String(product?.parentProductId || product?.productId || product?.id || "");

  const [averageRating, setAverageRating] = useState<number>(0);
  const [reviewsCount, setReviewsCount] = useState<number | null>(null);
  const [ratingCounts, setRatingCounts] = useState<Record<string, number>>({});
  const [reviews, setReviews] = useState<ProductReviewEntry[]>([]);
  const [viewIndex, setViewIndex] = useState<number>(0);
  const [isLoadingReviews, setIsLoadingReviews] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  const loadInitialReviews = useCallback(async () => {
    if (!productId) {
      setReviewsCount(0);
      setIsLoadingReviews(false);
      return;
    }
    setIsLoadingReviews(true);
    setReviewsError(null);
    const res = await getProductReviews(productId, 0, PAGE_SIZE);
    if (!res.ok || !res.data) {
      setReviewsError(res.errorMessage || "Unable to load reviews.");
      setIsLoadingReviews(false);
      return;
    }
    setAverageRating(res.data.averageRating);
    setReviewsCount(res.data.reviewsCount);
    setRatingCounts(res.data.ratingCounts);
    setReviews(res.data.reviews);
    setViewIndex(0);
    setIsLoadingReviews(false);
  }, [productId]);

  useEffect(() => {
    loadInitialReviews();
  }, [loadInitialReviews]);

  const handleLoadMore = async () => {
    if (!productId || isLoadingMore) return;
    const nextIndex = viewIndex + 1;
    setIsLoadingMore(true);
    const res = await getProductReviews(productId, nextIndex, PAGE_SIZE);
    setIsLoadingMore(false);
    if (!res.ok || !res.data) {
      setReviewsError(res.errorMessage || "Unable to load more reviews.");
      return;
    }
    setReviews((prev) => [...prev, ...res.data!.reviews]);
    setViewIndex(nextIndex);
  };

  const tabs = [
    { id: "desc", label: "Overview & Features" },
    { id: "specs", label: "Technical Specs" },
    {
      id: "reviews",
      label: reviewsCount !== null ? `Customer Reviews (${reviewsCount})` : "Customer Reviews",
    },
  ];

  const totalCount = reviewsCount ?? 0;
  const hasMore = reviews.length < totalCount;

  return (
    <div className="w-full">
      {/* ── Tab Navigation ── */}
      <div className="flex border-b border-[var(--border-color)] gap-2 sm:gap-6 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 px-1 text-xs sm:text-sm font-semibold transition-all relative whitespace-nowrap ${
              activeTab === tab.id
                ? "text-[var(--text-primary)] border-b-2 border-[var(--btn-primary)] font-bold"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}
      <div className="py-6">
        {/* Overview Tab */}
        {activeTab === "desc" && (
          <div className="prose prose-neutral max-w-none">
            {product?.description && sanitizeHtml(product.description).replace(/<[^>]*>/g, "").trim().length > 0 ? (
              <div
                suppressHydrationWarning
                className="text-[var(--text-secondary)] text-xs sm:text-sm leading-relaxed space-y-3"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(product.description),
                }}
              />
            ) : (
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
                Authentic {sanitize(product?.title || "product")} offered directly by the official merchant storefront.
              </p>
            )}
          </div>
        )}

        {/* Specs Tab */}
        {activeTab === "specs" && (
          <div className="overflow-hidden rounded-lg border border-[var(--border-color)]">
            <table className="min-w-full divide-y divide-[var(--border-color)]">
              <tbody className="divide-y divide-[var(--border-color)] bg-[var(--bg-surface)] text-xs">
                {product?.manufacturer && (
                  <tr className="hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="px-5 py-3 font-semibold text-[var(--text-secondary)] w-1/3">
                      Manufacturer
                    </td>
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                      {sanitize(product.manufacturer)}
                    </td>
                  </tr>
                )}
                {product?.category?.name && (
                  <tr className="hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="px-5 py-3 font-semibold text-[var(--text-secondary)]">
                      Category
                    </td>
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                      {sanitize(formatCategoryName(product.category.name))}
                    </td>
                  </tr>
                )}
                {product?.specs && typeof product.specs === "object" ? (
                  Object.entries(product.specs).map(([key, val]) => (
                    <tr key={key} className="hover:bg-[var(--bg-primary)] transition-colors">
                      <td className="px-5 py-3 font-semibold text-[var(--text-secondary)]">
                        {key}
                      </td>
                      <td className="px-5 py-3 font-medium text-[var(--text-primary)]">
                        {String(val)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="hover:bg-[var(--bg-primary)] transition-colors">
                    <td colSpan={2} className="px-5 py-4 text-center text-[var(--text-secondary)]">
                      No additional technical specifications provided.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="flex flex-col gap-5">
            {isLoadingReviews ? (
              <div aria-busy="true" aria-label="Loading product reviews" className="space-y-4">
                <div className="p-5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] flex flex-col sm:flex-row gap-6 animate-pulse motion-reduce:animate-none">
                  <div className="space-y-2">
                    <div className="h-9 w-16 rounded bg-[var(--border-color)]" />
                    <div className="h-4 w-24 rounded bg-[var(--border-color)]" />
                    <div className="h-3 w-28 rounded bg-[var(--border-color)]" />
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5, 4, 3, 2, 1].map((s) => (
                      <div key={s} className="h-3 w-full rounded bg-[var(--border-color)]" />
                    ))}
                  </div>
                </div>
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2 animate-pulse motion-reduce:animate-none"
                  >
                    <div className="h-3.5 w-32 rounded bg-[var(--border-color)]" />
                    <div className="h-3 w-20 rounded bg-[var(--border-color)]" />
                    <div className="h-10 w-full rounded bg-[var(--border-color)]" />
                  </div>
                ))}
              </div>
            ) : reviewsError ? (
              <div className="p-5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-3">
                <span>{reviewsError}</span>
                <button
                  type="button"
                  onClick={loadInitialReviews}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : totalCount === 0 ? (
              <div className="p-8 text-center bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                <p className="text-xs font-bold text-[var(--text-primary)]">No reviews yet</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  There are currently no reviews published for this product.
                </p>
              </div>
            ) : (
              <>
                {/* Average Rating + Star Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                  <div className="text-center sm:text-left flex flex-col justify-center">
                    <div className="text-4xl font-black font-display text-[var(--text-primary)]">
                      {averageRating.toFixed(1)}
                    </div>
                    <div className="flex items-center justify-center sm:justify-start gap-1 my-1.5">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`text-xs ${
                            i < Math.round(averageRating)
                              ? "text-[var(--text-primary)] fill-[var(--text-primary)]"
                              : "text-[#E5E5E5]"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {totalCount} verified {totalCount === 1 ? "review" : "reviews"}
                    </div>
                  </div>

                  <div className="sm:col-span-2 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = Number(ratingCounts[String(star)] || 0);
                      const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
                      return (
                        <div key={star} className="flex items-center gap-2.5 text-xs">
                          <span className="w-8 font-semibold text-[var(--text-secondary)] shrink-0">
                            {star} ★
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-color)] overflow-hidden">
                            <div
                              className="h-full bg-amber-400 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-[11px] text-[var(--text-secondary)] shrink-0">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Review List */}
                <div className="space-y-3">
                  {reviews.map((rev, idx) => (
                    <div
                      key={rev.reviewId || rev.id || idx}
                      className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[var(--text-primary)] text-xs">
                            {rev.reviewerFirstName || "Customer"}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--hover-bg)] border border-[var(--border-color)] px-1.5 py-0.5 rounded">
                            <FiCheck className="text-[10px]" /> Verified
                          </span>
                        </div>
                        {rev.date && (
                          <span className="text-[11px] text-[var(--text-secondary)]">
                            {rev.date}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-0.5 mb-1.5">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`text-[10px] ${
                              i < Number(rev.rating)
                                ? "text-amber-400 fill-amber-400"
                                : "text-[#E5E5E5]"
                            }`}
                          />
                        ))}
                      </div>

                      {rev.comment && (
                        <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap break-words">
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={handleLoadMore}
                      disabled={isLoadingMore}
                      className="px-5 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
                    >
                      {isLoadingMore ? "Loading..." : "Load more"}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductTabs;
