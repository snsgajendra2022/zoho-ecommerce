"use client";

import React, { useCallback, useEffect, useState } from "react";
import { FiCheckCircle, FiEdit2, FiMessageSquare, FiStar } from "react-icons/fi";
import toast from "react-hot-toast";
import StarRatingInput from "./StarRatingInput";
import {
  getOrderReviews,
  submitOrderReview,
  updateReview,
  type OrderReviewProductItem,
} from "@/lib/reviewsApi";

const MAX_COMMENT_LENGTH = 1000;

interface DraftState {
  rating: number;
  comment: string;
}

export default function OrderFeedbackSection({
  orderId,
  redirectPath,
}: {
  orderId: string;
  redirectPath: string;
}) {
  const [items, setItems] = useState<OrderReviewProductItem[]>([]);
  const [canReview, setCanReview] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, DraftState>>({});
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    const res = await getOrderReviews(orderId, redirectPath);
    if (res.unauthorized) return;
    if (!res.ok || !res.data) {
      setLoadError(res.errorMessage || "Unable to load order feedback.");
      setIsLoading(false);
      return;
    }
    setCanReview(res.data.canReview);
    setItems(res.data.items);
    setIsLoading(false);
  }, [orderId, redirectPath]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!isLoading && typeof window !== "undefined" && window.location.hash === "#feedback") {
      document.getElementById("feedback")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isLoading]);

  const getDraft = (productId: string, fallback?: DraftState): DraftState =>
    drafts[productId] || fallback || { rating: 0, comment: "" };

  const setDraft = (productId: string, patch: Partial<DraftState>) => {
    setDrafts((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || { rating: 0, comment: "" }),
        ...patch,
      },
    }));
  };

  const handleSubmitNew = async (item: OrderReviewProductItem) => {
    if (savingProductId) return;
    const draft = getDraft(item.productId);
    if (!draft.rating || draft.rating < 1 || draft.rating > 5) {
      const msg = "Please select a star rating from 1 to 5.";
      setItemErrors((prev) => ({ ...prev, [item.productId]: msg }));
      toast.error(msg);
      return;
    }

    setSavingProductId(item.productId);
    setItemErrors((prev) => {
      const next = { ...prev };
      delete next[item.productId];
      return next;
    });

    const res = await submitOrderReview(
      orderId,
      {
        productId: item.productId,
        rating: draft.rating,
        comment: draft.comment.trim(),
      },
      redirectPath
    );

    setSavingProductId(null);
    if (res.unauthorized) return;

    if (res.ok) {
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[item.productId];
        return next;
      });
      await loadReviews();
      setSuccessMessage("Thank you! Your review has been submitted.");
      return;
    }

    const msg = res.errorMessage || "Could not submit review.";
    setItemErrors((prev) => ({ ...prev, [item.productId]: msg }));
    toast.error(msg);
    if (res.shouldReload) {
      await loadReviews();
    }
  };

  const handleStartEdit = (item: OrderReviewProductItem) => {
    setEditingProductId(item.productId);
    setDrafts((prev) => ({
      ...prev,
      [item.productId]: {
        rating: Number(item.review?.rating) || 5,
        comment: item.review?.comment || "",
      },
    }));
    setItemErrors((prev) => {
      const next = { ...prev };
      delete next[item.productId];
      return next;
    });
  };

  const handleSaveEdit = async (item: OrderReviewProductItem) => {
    if (savingProductId) return;
    const reviewId = item.review?.reviewId || item.review?.id;
    if (!reviewId) {
      setItemErrors((prev) => ({ ...prev, [item.productId]: "Order or review not found" }));
      return;
    }
    const draft = getDraft(item.productId);
    if (!draft.rating || draft.rating < 1 || draft.rating > 5) {
      const msg = "Please select a star rating from 1 to 5.";
      setItemErrors((prev) => ({ ...prev, [item.productId]: msg }));
      toast.error(msg);
      return;
    }

    setSavingProductId(item.productId);
    setItemErrors((prev) => {
      const next = { ...prev };
      delete next[item.productId];
      return next;
    });

    const res = await updateReview(
      String(reviewId),
      {
        rating: draft.rating,
        comment: draft.comment.trim(),
      },
      redirectPath
    );

    setSavingProductId(null);
    if (res.unauthorized) return;

    if (res.ok) {
      setEditingProductId(null);
      await loadReviews();
      setSuccessMessage("Your review has been updated.");
      return;
    }

    const msg = res.errorMessage || "Could not update review.";
    setItemErrors((prev) => ({ ...prev, [item.productId]: msg }));
    toast.error(msg);
    if (res.shouldReload) {
      setEditingProductId(null);
      await loadReviews();
    }
  };

  return (
    <section
      id="feedback"
      className="mt-6 bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-2xl p-6 space-y-5 text-sm text-[var(--text-primary)] print:hidden"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div className="flex items-center gap-2">
          <FiMessageSquare className="w-4 h-4 text-[var(--text-primary)]" />
          <h2 className="text-base font-bold">Order Feedback &amp; Reviews</h2>
        </div>
        {!isLoading && !loadError && (
          <span className="text-xs text-[var(--text-secondary)]">
            {items.length} {items.length === 1 ? "item" : "items"}
          </span>
        )}
      </div>

      {isLoading ? (
        <div aria-busy="true" aria-label="Loading order feedback" className="space-y-4">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3 animate-pulse motion-reduce:animate-none"
            >
              <div className="h-4 w-48 rounded bg-[var(--border-color)]" />
              <div className="flex gap-2">
                {[0, 1, 2, 3, 4].map((s) => (
                  <div key={s} className="w-6 h-6 rounded bg-[var(--border-color)]" />
                ))}
              </div>
              <div className="h-20 w-full rounded-lg bg-[var(--border-color)]" />
              <div className="h-9 w-32 rounded-lg bg-[var(--border-color)]" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-3">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={loadReviews}
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold shrink-0"
          >
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-[var(--text-secondary)]">No reviewable items found for this order.</p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const isSaving = savingProductId === item.productId;
            const isEditing = editingProductId === item.productId;
            const draft = getDraft(item.productId);
            const err = itemErrors[item.productId];

            return (
              <div
                key={item.productId}
                className="p-4 sm:p-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    {item.productName || item.productId}
                  </h3>
                  {item.reviewed && !isEditing && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Reviewed
                    </span>
                  )}
                </div>

                {err && (
                  <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {err}
                  </p>
                )}

                {item.reviewed && !isEditing ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1" aria-label={`Rated ${item.review?.rating || 0} out of 5`}>
                        {[1, 2, 3, 4, 5].map((s) => (
                          <FiStar
                            key={s}
                            className={`w-4 h-4 ${
                              s <= Number(item.review?.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-[var(--border-color)]"
                            }`}
                          />
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleStartEdit(item)}
                        disabled={Boolean(savingProductId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--hover-bg)] disabled:opacity-50 cursor-pointer"
                      >
                        <FiEdit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </div>
                    {item.review?.comment ? (
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap break-words">
                        {item.review.comment}
                      </p>
                    ) : (
                      <p className="text-xs italic text-[var(--text-secondary)]">No written comment.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <span className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Rating <span className="text-red-500">*</span>
                      </span>
                      <StarRatingInput
                        value={draft.rating}
                        onChange={(r) => setDraft(item.productId, { rating: r })}
                        disabled={isSaving || (!item.reviewed && !canReview)}
                        label={`Rating for ${item.productName || item.productId}`}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor={`review-comment-${item.productId}`}
                          className="text-xs font-semibold text-[var(--text-secondary)]"
                        >
                          Comment (optional)
                        </label>
                        <span className="text-[11px] text-[var(--text-secondary)]">
                          {draft.comment.length}/{MAX_COMMENT_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id={`review-comment-${item.productId}`}
                        rows={3}
                        maxLength={MAX_COMMENT_LENGTH}
                        disabled={isSaving || (!item.reviewed && !canReview)}
                        value={draft.comment}
                        onChange={(e) =>
                          setDraft(item.productId, {
                            comment: e.target.value.slice(0, MAX_COMMENT_LENGTH),
                          })
                        }
                        placeholder="Share your experience with this product..."
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--btn-primary)] disabled:opacity-50"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(item)}
                            disabled={isSaving}
                            className="px-4 py-2 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            {isSaving ? "Saving..." : "Save Changes"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingProductId(null)}
                            disabled={isSaving}
                            className="px-4 py-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] text-xs font-bold text-[var(--text-primary)] disabled:opacity-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSubmitNew(item)}
                          disabled={isSaving || !canReview}
                          className="px-4 py-2 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold disabled:opacity-50 cursor-pointer"
                        >
                          {isSaving ? "Submitting..." : "Submit Review"}
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {successMessage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-success-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-sm rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] p-6 shadow-xl text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <FiCheckCircle className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 id="review-success-title" className="text-base font-bold text-[var(--text-primary)]">
              {successMessage}
            </h3>
            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="w-full py-2.5 px-4 rounded-xl bg-[var(--btn-primary)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
