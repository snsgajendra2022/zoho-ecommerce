// *********************
// Role of the component: Product item card
// Name of the component: ProductItem.tsx
// Version: 7.0 – Production-Ready Multi-Seller Card
// *********************

import Image from "next/image";
import React from "react";
import Link from "next/link";
import { sanitize } from "@/lib/sanitize";
import AddToCartSingleProductBtn from "./AddToCartSingleProductBtn";
import BuyNowSingleProductBtn from "./BuyNowSingleProductBtn";
import { FiStar, FiPackage } from "react-icons/fi";

export function resolveProductImage(product: any): string | null {
  if (!product) return null;
  const candidate = product.mainImage || product.image || product.imageUrl || product.image_url;
  if (!candidate || typeof candidate !== "string") return null;
  const trimmed = candidate.trim();
  if (
    !trimmed ||
    trimmed.includes("product_placeholder.jpg") ||
    trimmed === "/randomuser.jpg" ||
    trimmed.toLowerCase() === "undefined" ||
    trimmed.toLowerCase() === "null"
  ) {
    return null;
  }
  return trimmed.startsWith("/") || trimmed.startsWith("http") ? trimmed : `/${trimmed}`;
}

const ProductItem = ({
  product,
  color,
  index = 0,
  hrefPrefix,
}: {
  product: any;
  color?: string;
  index?: number;
  hrefPrefix?: string;
}) => {
  const hasRating = typeof product.rating === "number" && product.rating > 0;
  const ratingValue = hasRating ? product.rating : null;
  const originalPrice = Number(product.originalPrice || product.compareAtPrice) || null;
  const price = Number(product.price) || 0;
  const discount =
    originalPrice && price > 0 && originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;

  const productHref = hrefPrefix
    ? `${hrefPrefix.replace(/\/+$/, "")}/product/${product.slug || product.id}`
    : `/product/${product.slug || product.id}`;

  const imageSrc = resolveProductImage(product);
  const isAvailable = product.inStock === undefined || product.inStock === true || Number(product.inStock) > 0;
  const categoryLabel = product?.category?.name || "CATALOG";

  const buttonProps = {
    product: { ...product, mainImage: imageSrc || undefined },
    quantityCount: 1,
    storeSlug: hrefPrefix?.replace(/^\/+|\/+$/g, "") || undefined,
    compact: true,
    disabled: !isAvailable || price <= 0,
  };

  return (
    <div className="group relative flex flex-col h-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-2xs hover:shadow-card-hover hover:border-[var(--border-input)] transition-all duration-200 overflow-hidden">
      {/* ── Discount Badge ── */}
      {discount > 0 && (
        <div className="absolute top-2.5 left-2.5 z-10">
          <span className="bg-red-500 text-white text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md shadow-2xs">
            {discount}% OFF
          </span>
        </div>
      )}

      {/* ── Product Image Container (Consistent Aspect Ratio) ── */}
      <Link
        href={productHref}
        className="relative block w-full aspect-[5/6] bg-[var(--hover-bg)] border-b border-[var(--border-color)] overflow-hidden"
      >
        {imageSrc ? (
          <Image
            src={imageSrc}
            alt={sanitize(product?.title || product?.name) || "Product image"}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center select-none bg-[var(--bg-primary)]">
            <div className="w-10 h-10 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-muted)] shadow-2xs mb-1.5 group-hover:scale-105 transition-transform">
              <FiPackage className="text-lg text-[var(--text-secondary)]" />
            </div>
            <span className="text-[10px] font-semibold text-[var(--text-secondary)]">No image available</span>
          </div>
        )}
      </Link>

      {/* ── Card Content ── */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 gap-1.5">
        {/* Category & Rating */}
        <div className="flex items-center justify-between gap-2 text-xs">
          {/* <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider truncate">
            {categoryLabel}
          </span> */}
          
          {/* Title */}
          <Link
            href={productHref}
            className="text-xs sm:text-sm font-bold text-[var(--text-primary)] hover:underline transition-colors leading-snug line-clamp-2 min-h-[2.4rem]"
            title={sanitize(product.title || product.name)}
          >
            {sanitize(product.title || product.name)}
          </Link>
          {hasRating && (
            <div className="flex items-center gap-1 flex-shrink-0 text-[11px] font-semibold text-[var(--text-primary)]">
              <FiStar className="text-amber-500 fill-amber-500 text-[10px]" />
              <span>{ratingValue?.toFixed(1)}</span>
            </div>
          )}
        </div>



        {/* Price & Stock Row */}
        <div className="mt-auto pt-2 flex flex-wrap items-baseline justify-between gap-1 border-t border-[var(--border-color)]">
          <div className="flex items-baseline gap-1.5">
            {price > 0 ? (
              <span className="text-base font-black text-[var(--text-primary)] font-display">₹{price.toLocaleString("en-IN")}</span>
            ) : (
              <span className="text-xs font-bold text-[var(--text-secondary)]">Price on request</span>
            )}
            {price > 0 && originalPrice && originalPrice > price ? (
              <span className="text-xs text-[var(--text-muted)] line-through">₹{originalPrice.toLocaleString("en-IN")}</span>
            ) : null}
          </div>

          <span
            className={`whitespace-nowrap text-[10px] font-bold px-1.5 py-0.5 rounded${isAvailable
                ? "text-emerald-700 bg-emerald-50 border border-emerald-200"
                : "text-amber-700 bg-amber-50 border border-amber-200"
              }`}
          >
            {isAvailable ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* Actions: side by side only when the card is wide enough */}
        <div className="pt-2 flex flex-wrap gap-2 [&>button]:min-w-[7.5rem]">
          <AddToCartSingleProductBtn {...buttonProps} />
          <BuyNowSingleProductBtn {...buttonProps} />
        </div>
      </div>
    </div>
  );
};

export default ProductItem;
