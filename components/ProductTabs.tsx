// *********************
// Role of the component: Single product tabs
// Name of the component: ProductTabs.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

"use client";

import React, { useState } from "react";
import { formatCategoryName } from "@/utils/categoryFormating";
import { sanitize, sanitizeHtml } from "@/lib/sanitize";
import { FiStar, FiCheck, FiShield, FiTruck, FiRefreshCw } from "react-icons/fi";

const ProductTabs = ({ product }: { product: any }) => {
  const [activeTab, setActiveTab] = useState<"desc" | "specs" | "reviews">("desc");

  const reviewsCount = product?.reviewsCount ?? (Array.isArray(product?.reviews) ? product.reviews.length : null);
  const tabs = [
    { id: "desc", label: "Overview & Features" },
    { id: "specs", label: "Technical Specs" },
    { id: "reviews", label: reviewsCount != null ? `Customer Reviews (${reviewsCount})` : "Customer Reviews" },
  ];

  return (
    <div className="w-full">
      {/* ── Tab Navigation ── */}
      <div className="flex border-b border-[var(--border-color)] gap-2 sm:gap-6 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.id}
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
                {product?.productId && (
                  <tr className="hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="px-5 py-3 font-semibold text-[var(--text-secondary)] w-1/3">
                      Product ID
                    </td>
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)] font-mono">
                      {product.productId}
                    </td>
                  </tr>
                )}
                {product?.sku && (
                  <tr className="hover:bg-[var(--bg-primary)] transition-colors">
                    <td className="px-5 py-3 font-semibold text-[var(--text-secondary)] w-1/3">
                      SKU
                    </td>
                    <td className="px-5 py-3 font-medium text-[var(--text-primary)] font-mono">
                      {product.sku}
                    </td>
                  </tr>
                )}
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
            {product?.rating ? (
              <div className="flex items-center gap-6 p-5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <div className="text-center sm:text-left">
                  <div className="text-4xl font-black font-display text-[var(--text-primary)]">
                    {Number(product.rating).toFixed(1)}
                  </div>
                  <div className="flex items-center justify-center sm:justify-start gap-1 my-1">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        className={`text-xs ${
                          i < Math.round(Number(product.rating))
                            ? "text-[var(--text-primary)] fill-[var(--text-primary)]"
                            : "text-[#E5E5E5]"
                        }`}
                      />
                    ))}
                  </div>
                  {product?.reviewsCount ? (
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      {product.reviewsCount} verified {product.reviewsCount === 1 ? "rating" : "ratings"}
                    </div>
                  ) : (
                    <div className="text-[11px] text-[var(--text-secondary)]">Verified customer rating</div>
                  )}
                </div>
              </div>
            ) : null}

            {Array.isArray(product?.reviews) && product.reviews.length > 0 ? (
              <div className="space-y-3">
                {product.reviews.map((rev: any, idx: number) => (
                  <div key={rev.id || idx} className="p-4 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)]">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[var(--text-primary)] text-xs">
                          {rev.author || rev.userName || "Customer"}
                        </span>
                        {rev.verified && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--text-secondary)] bg-[var(--hover-bg)] border border-[var(--border-color)] px-1.5 py-0.5 rounded">
                            <FiCheck className="text-[10px]" /> Verified
                          </span>
                        )}
                      </div>
                      {rev.date && <span className="text-[11px] text-[var(--text-secondary)]">{rev.date}</span>}
                    </div>

                    {rev.rating && (
                      <div className="flex items-center gap-0.5 mb-1.5">
                        {[...Array(5)].map((_, i) => (
                          <FiStar
                            key={i}
                            className={`text-[10px] ${
                              i < Number(rev.rating) ? "text-[var(--text-primary)] fill-[var(--text-primary)]" : "text-[#E5E5E5]"
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    {rev.title && <h5 className="text-xs font-bold text-[var(--text-primary)] mb-0.5">{rev.title}</h5>}
                    {rev.comment && <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-[var(--bg-primary)] rounded-xl border border-[var(--border-color)]">
                <p className="text-xs font-bold text-[var(--text-primary)]">No customer reviews yet</p>
                <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                  There are currently no reviews published for this product.
                </p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default ProductTabs;
