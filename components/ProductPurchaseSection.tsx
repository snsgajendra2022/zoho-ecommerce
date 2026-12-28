"use client";

// Photo and buying column of the product page. With size/colour variants, the chosen
// variant supplies the price, MRP, stock, SKU, photos and the id that goes to the cart.

import React, { useState } from "react";
import { FiShield, FiTruck, FiRefreshCcw } from "react-icons/fi";
import SingleProductGallery from "./SingleProductGallery";
import StockAvailabillity from "./StockAvailabillity";
import UrgencyText from "./UrgencyText";
import SingleProductDynamicFields from "./SingleProductDynamicFields";
import ProductRatingSummary from "./ProductRatingSummary";
import { sanitize } from "@/lib/sanitize";
import { deliveryText } from "@/lib/charges";
import { getOptions, pickVariant, type ProductVariant } from "@/lib/variants";

export default function ProductPurchaseSection({
  product,
  images,
  storeSlug,
}: {
  product: any;
  images: any[];
  storeSlug: string;
}) {
  const variants: ProductVariant[] = Array.isArray(product.variants) ? product.variants : [];
  const options = getOptions(product.options, variants);
  const [selectedId, setSelectedId] = useState<string>(
    () => (variants.find((v) => Number(v.stock) > 0) || variants[0])?.productId || ""
  );
  const variant = variants.find((v) => v.productId === selectedId) || variants[0];

  const variantImages = variant?.images?.filter(Boolean) || [];
  const shown = variant
    ? {
        ...product,
        id: variant.productId,
        productId: variant.productId,
        parentProductId: product.productId,
        sku: variant.sku || variant.productId,
        price: Number(variant.price) || 0,
        originalPrice: variant.originalPrice,
        compareAtPrice: variant.originalPrice,
        stock: Number(variant.stock) || 0,
        inStock: Number(variant.stock) > 0 ? 1 : 0,
        mainImage: variantImages[0] || product.mainImage,
        attributes: variant.attributes,
        title: `${product.title} (${Object.values(variant.attributes || {}).join(" / ")})`,
      }
    : product;

  // Same discount rule as the product cards, so both always show the same figure
  const price = Number(shown.price || 0);
  const originalPrice = Number(shown.originalPrice || shown.compareAtPrice) || 0;
  const discount = price > 0 && originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0;
  const stock = Number(shown.stock);
  const delivery = deliveryText(product.shippingFee);

  const gallery = variantImages.length
    ? variantImages.map((image, i) => ({ imageID: `${variant?.productId}-${i}`, productID: product.productId, image }))
    : images;

  return (
    <>
      {/* Images */}
      <SingleProductGallery key={shown.productId} images={gallery} mainImage={shown.mainImage} title={product.title} />

      {/* Details */}
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[var(--text-primary)] tracking-tight font-display">
            {sanitize(product.title)}
          </h1>
          <div className="mt-2">
            <ProductRatingSummary productId={String(product.parentProductId || product.productId || product.id || "")} />
          </div>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-display">
            ₹{price.toLocaleString("en-IN")}
          </span>
          {discount > 0 && (
            <>
              <span className="text-base text-[var(--text-muted)] line-through">
                <span className="sr-only">MRP </span>₹{originalPrice.toLocaleString("en-IN")}
              </span>
              <span className="text-xs font-bold text-white bg-red-500 rounded-md px-2 py-1">{discount}% OFF</span>
              <span className="w-full text-xs font-semibold text-emerald-600">
                You save ₹{(originalPrice - price).toLocaleString("en-IN")}
              </span>
            </>
          )}
        </div>

        <p className="-mt-3 text-xs text-[var(--text-secondary)]">
          Inclusive of all taxes{Number(product.gstRate) > 0 && ` (GST ${Number(product.gstRate)}%)`}
          {delivery && <span className="block font-semibold text-[var(--text-primary)] mt-1">{delivery}</span>}
        </p>

        {variant &&
          options.map((option) => (
            <fieldset key={option.name}>
              <legend className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                {option.name}: <span className="text-[var(--text-primary)]">{variant.attributes?.[option.name]}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {option.values.map((value) => {
                  const target = pickVariant(variants, variant.attributes, option.name, value);
                  const active = variant.attributes?.[option.name] === value;
                  const soldOut = !(Number(target?.stock) > 0);
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={active}
                      title={soldOut ? "Out of stock" : undefined}
                      onClick={() => target && setSelectedId(target.productId)}
                      className={`min-w-[44px] px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors ${
                        active
                          ? "border-[var(--btn-primary)] bg-[var(--btn-primary)] text-[var(--btn-primary-text)]"
                          : "border-[var(--border-input)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--btn-primary)]"
                      } ${soldOut ? "line-through opacity-50" : ""}`}
                    >
                      {value}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

        <StockAvailabillity inStock={shown.inStock ? 1 : 0} />
        {stock > 0 && stock <= 5 && <UrgencyText stock={stock} />}

        <div className="py-4 border-y border-[var(--border-color)]">
          <SingleProductDynamicFields key={shown.productId} product={shown} storeSlug={storeSlug} />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2">
          {[
            [FiTruck, "Direct Shipping"],
            [FiShield, "Verified Store"],
            [FiRefreshCcw, "Protected Return"],
          ].map(([Icon, label]: any) => (
            <div key={label} className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shadow-2xs">
              <Icon className="mx-auto text-base text-[var(--text-primary)] mb-1" />
              <span className="text-[11px] font-bold text-[var(--text-primary)] block">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
