import { formatPrice } from "@/lib/money";
import {
  StockAvailabillity,
  UrgencyText,
  ProductTabs,
  SingleProductDynamicFields,
  SingleProductGallery,
  ProductItem,
} from "@/components";
import apiClient from "@/lib/api";
import itemsApi from "@/lib/itemsApi";
import Link from "next/link";
import React from "react";
import { FiFacebook, FiTwitter } from "react-icons/fi";
import { FaPinterest } from "react-icons/fa6";
import { sanitize } from "@/lib/sanitize";
import { FiShield, FiTruck, FiRefreshCcw, FiStar, FiChevronRight, FiShare2, FiInbox } from "react-icons/fi";

interface SingleProductPageProps {
  params: Promise<{ productSlug: string; id: string }>;
}

const SingleProductPage = async ({ params }: SingleProductPageProps) => {
  const paramsAwaited = await params;
  const slug = paramsAwaited?.productSlug;

  let product: any = null;
  let images: any[] = [];
  let relatedProducts: any[] = [];

  try {
    try {
      const item = await itemsApi.getItemById(slug);
      if (item && (item.productId || item.item_id || item.name)) {
        product = {
          id: String(item.productId || item.item_id || slug),
          productId: String(item.productId || item.item_id || slug),
          title: item.name || item.internalName || slug,
          name: item.name || item.internalName || slug,
          price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
          inStock: item.stock_on_hand !== undefined ? (Number(item.stock_on_hand) > 0 ? 1 : 0) : 1,
          mainImage: item.mainImage || item.image || "/product_placeholder.jpg",
          description: item.description || "",
          slug: String(item.productId || item.item_id || slug),
        };
      }
    } catch {
      const slugData = await apiClient.get(`/slugs/${slug}`);
      if (slugData && slugData.ok) {
        const json = await slugData.json();
        product = json?.data || json;
      }
    }

    if (product?.id) {
      const imagesData = await apiClient.get(`/images/${product.id}`);
      if (imagesData && imagesData.ok) {
        const jsonImg = await imagesData.json();
        if (Array.isArray(jsonImg)) images = jsonImg;
      }
    }

    const allItems = await itemsApi.getItems({ viewSize: "12", viewIndex: "0", keyword: "" });
    if (Array.isArray(allItems)) {
      relatedProducts = allItems
        .filter((p: any) => String(p.productId || p.id) !== slug && String(p.productId || p.id) !== product?.id)
        .slice(0, 8)
        .map((item: any, idx: number) => ({
          id: String(item.productId || item.id || `item-${idx}`),
          title: item.name || item.internalName || "Item",
          name: item.name || item.internalName || "Item",
          price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
          mainImage: item.mainImage || item.image || "/product_placeholder.jpg",
          slug: String(item.productId || item.id),
        }));
    }
  } catch {
    // Network or parse issue
  }

  if (!product || !product.id) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center text-3xl text-[var(--text-secondary)] mb-4 shadow-sm">
          <FiInbox />
        </div>
        <h1 className="text-2xl font-black text-[var(--text-primary)] mb-2 font-display">Product Not Found</h1>
        <p className="text-xs text-[var(--text-secondary)] max-w-sm mb-6">
          The requested product could not be found or has been removed from the catalog.
        </p>
        <Link
          href="/shop"
          className="px-6 py-3 bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl hover:bg-[var(--btn-primary-hover)] transition-all shadow-subtle"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const paymentMethods = ["visa", "mastercard", "ae", "paypal", "dinersclub", "discover"];
  const discount = product?.discountPercent ? Number(product.discountPercent) : 0;
  const originalPrice = product?.compareAtPrice
    ? Number(product.compareAtPrice)
    : discount > 0
    ? Math.round(product.price * (1 + discount / 100))
    : null;
  const stockOnHand = typeof product?.stock_on_hand === "number"
    ? product.stock_on_hand
    : typeof product?.stock === "number"
    ? product.stock
    : undefined;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* ── Breadcrumb ── */}
        <nav className="text-xs font-medium text-[var(--text-secondary)] mb-6 flex items-center gap-2 flex-wrap">
          <Link href="/" className="hover:text-[var(--text-primary)] hover:underline transition-colors">Home</Link>
          <FiChevronRight className="text-[var(--text-muted)] text-xs" />
          <Link href="/shop" className="hover:text-[var(--text-primary)] hover:underline transition-colors">Shop</Link>
          <FiChevronRight className="text-[var(--text-muted)] text-xs" />
          {product?.category?.name && (
            <>
              <Link href={`/shop/${product.category.name.toLowerCase().replace(/\s+/g, '-')}`} className="hover:text-[var(--text-primary)] hover:underline transition-colors">
                {product.category.name}
              </Link>
              <FiChevronRight className="text-[var(--text-muted)] text-xs" />
            </>
          )}
          <span className="text-[var(--text-primary)] font-semibold truncate max-w-[280px]">
            {sanitize(product?.title)}
          </span>
        </nav>

        {/* ── Main Product Card ── */}
        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-color)] shadow-card p-6 lg:p-10 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* ── Left Gallery (5 cols) ── */}
            <div className="lg:col-span-5">
              <SingleProductGallery
                mainImage={product?.mainImage}
                images={images}
                title={product?.title}
              />
            </div>

            {/* ── Right Details (7 cols) ── */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              {/* Category & Badge */}
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2">
                  <span className="bg-[var(--bg-primary)] text-[var(--text-primary)] border border-[var(--border-color)] text-[11px] font-semibold px-2.5 py-0.5 rounded uppercase">
                    {product?.category?.name || "Catalog"}
                  </span>
                  {discount > 0 && (
                    <span className="bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-[11px] font-bold px-2 py-0.5 rounded">
                      Save {discount}%
                    </span>
                  )}
                </div>
              </div>

              {/* Title */}
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">
                {sanitize(product?.title)}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2.5">
                {typeof product?.rating === "number" && product.rating > 0 ? (
                  <>
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          className={`text-xs ${
                            i < Math.round(product.rating)
                              ? "fill-[var(--text-primary)] text-[var(--text-primary)]"
                              : "text-[#E5E5E5]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-[var(--text-primary)]">{Number(product.rating).toFixed(1)}</span>
                    <span className="text-[#E5E5E5]">·</span>
                    <span className="text-xs text-[var(--text-secondary)] font-medium">
                      {product?.reviewsCount ? `${product.reviewsCount} verified ratings` : "Customer rating"}
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-[var(--text-secondary)] font-medium">No reviews yet</span>
                )}
              </div>

              {/* Price Row */}
              <div className="flex items-baseline gap-3 p-4 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)]">
                <span className="font-display text-3xl font-bold text-[var(--text-primary)]">
                  {formatPrice(product?.price)}
                </span>
                {originalPrice && originalPrice > product.price ? (
                  <>
                    <span className="text-sm text-[var(--text-secondary)] line-through">
                      {formatPrice(originalPrice)}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)] bg-[var(--hover-bg)] border border-[var(--border-color)] px-2 py-0.5 rounded">
                      Save {formatPrice(originalPrice - product?.price)}
                    </span>
                  </>
                ) : null}
              </div>

              {/* Stock Status & Urgency */}
              <div className="space-y-2.5">
                <StockAvailabillity stock={stockOnHand} inStock={product?.inStock ? 1 : 0} />
                {typeof stockOnHand === "number" && stockOnHand > 0 && stockOnHand <= 5 ? (
                  <UrgencyText stock={stockOnHand} />
                ) : null}
              </div>

              {/* Dynamic Interactive Fields (Add to Cart / Buy Now) */}
              <div className="pt-2">
                <SingleProductDynamicFields product={product} />
              </div>

              {/* Share & Payment Methods */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-[var(--border-color)]">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1">
                    <FiShare2 /> Share:
                  </span>
                  <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <a href="#" aria-label="Share on Facebook" className="w-6 h-6 rounded bg-[var(--hover-bg)] hover:bg-[var(--hover-bg)] flex items-center justify-center transition-colors">
                      <FiFacebook className="text-xs" />
                    </a>
                    <a href="#" aria-label="Share on Twitter" className="w-6 h-6 rounded bg-[var(--hover-bg)] hover:bg-[var(--hover-bg)] flex items-center justify-center transition-colors">
                      <FiTwitter className="text-xs" />
                    </a>
                    <a href="#" aria-label="Share on Pinterest" className="w-6 h-6 rounded bg-[var(--hover-bg)] hover:bg-[var(--hover-bg)] flex items-center justify-center transition-colors">
                      <FaPinterest className="text-xs" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] text-[var(--text-secondary)]">Guaranteed Safe Checkout:</span>
                  <div className="flex items-center gap-1.5">
                    {paymentMethods.map((brand) => (
                      <img
                        key={brand}
                        src={`/${brand}.svg`}
                        alt={brand}
                        className="h-3.5 opacity-60 hover:opacity-100 transition-opacity"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Product Tabs ── */}
        <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-color)] shadow-card p-6 lg:p-8">
          <ProductTabs product={product} />
        </div>
      </div>

      {/* ── Related Products (Full Width Section) ── */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="w-full bg-[var(--bg-surface)] border-t border-[var(--border-color)] py-12 lg:py-16 mt-8">
          <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--border-color)]">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold font-display text-[var(--text-primary)]">
                  You May Also Like
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                  Complementary electronics curated for your tech setup.
                </p>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-primary)] hover:bg-[var(--btn-primary-hover)] hover:text-[var(--btn-primary-text)] border border-[var(--border-color)] rounded-xl transition-all shadow-2xs"
              >
                <span>View Shop</span>
                <span>&rarr;</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6">
              {relatedProducts.map((relProduct, idx) => (
                <ProductItem key={relProduct.id} product={relProduct as any} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default SingleProductPage;
