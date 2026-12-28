"use client";

import React, { useEffect, useState } from "react";
import { FiStar } from "react-icons/fi";
import { getProductReviews } from "@/lib/reviewsApi";

export default function ProductRatingSummary({ productId }: { productId: string }) {
  const [averageRating, setAverageRating] = useState<number>(0);
  const [reviewsCount, setReviewsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!productId) {
      setIsLoading(false);
      return;
    }
    let active = true;
    (async () => {
      setIsLoading(true);
      const res = await getProductReviews(productId, 0, 1);
      if (!active) return;
      if (res.ok && res.data) {
        setAverageRating(res.data.averageRating);
        setReviewsCount(res.data.reviewsCount);
      }
      setIsLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [productId]);

  if (isLoading) {
    return (
      <div aria-busy="true" className="flex items-center gap-2 animate-pulse motion-reduce:animate-none">
        <div className="h-3.5 w-24 rounded bg-[var(--border-color)]" />
        <div className="h-3.5 w-20 rounded bg-[var(--border-color)]" />
      </div>
    );
  }

  if (reviewsCount === 0) {
    return <span className="text-xs text-[var(--text-secondary)] font-medium">No reviews yet</span>;
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${averageRating.toFixed(1)} out of 5`}>
        {[...Array(5)].map((_, i) => (
          <FiStar
            key={i}
            className={`text-xs ${
              i < Math.round(averageRating)
                ? "fill-[var(--text-primary)] text-[var(--text-primary)]"
                : "text-[#E5E5E5]"
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-bold text-[var(--text-primary)]">{averageRating.toFixed(1)}</span>
      <span className="text-[#E5E5E5]">·</span>
      <span className="text-xs text-[var(--text-secondary)] font-medium">
        {reviewsCount} {reviewsCount === 1 ? "review" : "reviews"}
      </span>
    </div>
  );
}
