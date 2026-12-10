export const revalidate = 30;

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import apiClient from "@/lib/api";
import {
  getStoreProduct,
  getStorefront,
  getSellerDetails,
  getSellerProducts,
  deduplicateProducts,
  normalizeProduct,
} from "@/lib/storefrontApi";
import { buildStoreUrl, buildCategoryUrl, isReservedSlug } from "@/lib/storeUrl";
import { StoreProvider } from "@/context/StoreContext";
import {
  StockAvailabillity,
  UrgencyText,
  ProductTabs,
  SingleProductDynamicFields,
  SingleProductGallery,
  ProductItem,
} from "@/components";
import { sanitize } from "@/lib/sanitize";
import { FaStore } from "react-icons/fa6";
import { FiShield, FiTruck, FiRefreshCcw, FiChevronRight, FiInbox } from "react-icons/fi";

interface StoreProductPageProps {
  params: Promise<{ storeSlug: string; productSlug: string }>;
}

export async function generateMetadata({ params }: StoreProductPageProps) {
  const { storeSlug, productSlug } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Product" };
  }
  const [sellerData, storefront, rawProduct] = await Promise.all([
    getSellerDetails(storeSlug),
    getStorefront(storeSlug),
    getStoreProduct(storeSlug, productSlug),
  ]);
  const storeName =
    sellerData?.storeName ||
    sellerData?.seller?.storeName ||
    storefront?.storeName ||
    storefront?.store?.storeName ||
    storefront?.store?.name ||
    storeSlug;

  const productTitle = rawProduct?.title || rawProduct?.name || productSlug;

  return {
    title: `${storeName} | ${productTitle}`,
    description: rawProduct?.description ? sanitize(rawProduct.description) : `Buy ${productTitle} from ${storeName} on Zoho Ecommerce.`,
  };
}

export default async function StoreProductPage({ params }: StoreProductPageProps) {
  const { storeSlug, productSlug } = await params;

  if (!storeSlug || isReservedSlug(storeSlug)) {
    notFound();
  }

  // 1. Fetch store info from /sellers/:storeSlug and /storefront/:storeSlug in parallel
  const [sellerData, storefront, rawProduct] = await Promise.all([
    getSellerDetails(storeSlug),
    getStorefront(storeSlug),
    getStoreProduct(storeSlug, productSlug),
  ]);

  const seller = sellerData?.seller;
  const store = storefront?.store || seller;

  if (!sellerData && (!storefront || !storefront.store)) {
    notFound();
  }

  // 2. Validate store status
  const status = seller?.status || store?.status;
  if (status && status.toUpperCase() !== "ACTIVE") {
    notFound();
  }

  const storeName =
    sellerData?.storeName ||
    seller?.storeName ||
    storefront?.storeName ||
    store?.storeName ||
    store?.name ||
    storeSlug;
  const verifiedSlug = sellerData?.slug || seller?.slug || store?.slug || storefront?.slug || storeSlug;

  // 3. Product validation
  if (!rawProduct) {
    return (
      <StoreProvider storeSlug={verifiedSlug} storeName={storeName}>
        <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center text-3xl text-[var(--text-secondary)] mb-4 shadow-sm">
            <FiInbox />
          </div>
          <h1 className="text-2xl font-black text-[var(--text-primary)] mb-2 font-display">Product Not Found</h1>
          <p className="text-xs text-[var(--text-secondary)] max-w-sm mb-6">
            The requested product could not be found in {storeName}&apos;s catalog.
          </p>
          <Link
            href={buildStoreUrl(verifiedSlug)}
            className="px-6 py-3 bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl hover:bg-[var(--btn-primary-hover)] transition-all shadow-subtle"
          >
            Return to {storeName}
          </Link>
        </div>
      </StoreProvider>
    );
  }

  const product = normalizeProduct(rawProduct);

  // 4. Fetch images if available
  let images: any[] = [];
  try {
    const imagesData = await apiClient.get(`/images/${product.id}`);
    if (imagesData && imagesData.ok) {
      const jsonImg = await imagesData.json().catch(() => null);
      if (Array.isArray(jsonImg)) images = jsonImg;
    }
  } catch {
    // Non-fatal
  }

  // 5. Related products from this seller
  let relatedCandidates: any[] = [
    ...(Array.isArray(storefront?.latestProducts) ? storefront.latestProducts : []),
    ...(Array.isArray(storefront?.featuredProducts) ? storefront.featuredProducts : []),
    ...(Array.isArray(storefront?.products) ? storefront.products : []),
    ...(sellerData?.products || []),
  ];

  if (relatedCandidates.length === 0) {
    relatedCandidates = await getSellerProducts(storeSlug);
  }

  const relatedProducts = deduplicateProducts(relatedCandidates)
    .filter(
      (p) =>
        p.id !== product.id &&
        p.productId !== product.productId &&
        p.slug !== product.slug
    )
    .slice(0, 8);

  const categorySlug = product.category?.slug || product.categorySlug || product.categoryId;
  const categoryName = product.category?.name || product.categoryName || (categorySlug ? String(categorySlug).replace(/-/g, " ") : "Catalog");

  return (
    <StoreProvider
      storeSlug={verifiedSlug}
      storeName={storeName}
      store={storefront?.store || seller}
      theme={storefront?.theme}
      layout={storefront?.layout}
      navigation={storefront?.navigation || []}
      categories={storefront?.categories || []}
      collections={storefront?.collections || []}
      products={relatedCandidates}
    >
      <div className="min-h-screen bg-[var(--bg-primary)] overflow-x-hidden w-full">
        {/* ── Breadcrumb with Store Scoping ── */}
        <div className="bg-[var(--bg-surface)] border-b border-[var(--border-color)] py-3.5 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1400px] mx-auto flex items-center gap-2 text-xs text-[var(--text-secondary)] overflow-x-auto whitespace-nowrap no-scrollbar scrollbar-none w-full">
            <Link href="/" className="hover:text-[var(--text-primary)] transition-colors">
              Home
            </Link>
            <FiChevronRight className="text-[10px] text-[var(--text-muted)]" />
            <Link
              href={buildStoreUrl(verifiedSlug)}
              className="hover:text-[var(--text-primary)] transition-colors font-medium text-[var(--text-primary)] flex items-center gap-1"
            >
              <FaStore className="text-[10px]" />
              <span>{storeName}</span>
            </Link>
            {categorySlug && (
              <>
                <FiChevronRight className="text-[10px] text-[var(--text-muted)]" />
                <Link
                  href={buildCategoryUrl(verifiedSlug, categorySlug)}
                  className="hover:text-[var(--text-primary)] transition-colors"
                >
                  {categoryName}
                </Link>
              </>
            )}
            <FiChevronRight className="text-[10px] text-[var(--text-muted)]" />
            <span className="text-[var(--text-secondary)] truncate max-w-[200px]">{sanitize(product.title)}</span>
          </div>
        </div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-xs">
            {/* Images */}
            <SingleProductGallery images={images} mainImage={product.mainImage} title={product.title} />

            {/* Details */}
            <div className="flex flex-col gap-5">
              <div>
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[var(--text-primary)] tracking-tight font-display">
                  {sanitize(product.title)}
                </h1>
                <p className="text-xs font-mono text-[var(--text-secondary)] mt-1">SKU: {product.sku || product.id}</p>
              </div>

              <div className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] font-display">
                ₹{Number(product.price || 0).toLocaleString()}
              </div>

              <StockAvailabillity inStock={product.inStock ? 1 : 0} />
              {Number((product as any).stock) > 0 && Number((product as any).stock) <= 5 && (
                <UrgencyText stock={Number((product as any).stock)} />
              )}

              <div className="py-4 border-y border-[var(--border-color)]">
                <SingleProductDynamicFields product={product as any} storeSlug={verifiedSlug} />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shadow-2xs">
                  <FiTruck className="mx-auto text-base text-[var(--text-primary)] mb-1" />
                  <span className="text-[11px] font-bold text-[var(--text-primary)] block">Direct Shipping</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shadow-2xs">
                  <FiShield className="mx-auto text-base text-[var(--text-primary)] mb-1" />
                  <span className="text-[11px] font-bold text-[var(--text-primary)] block">Verified Store</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] text-center shadow-2xs">
                  <FiRefreshCcw className="mx-auto text-base text-[var(--text-primary)] mb-1" />
                  <span className="text-[11px] font-bold text-[var(--text-primary)] block">Protected Return</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Tabs */}
          <div className="mt-8 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 sm:p-8 shadow-xs">
            <ProductTabs product={product} />
          </div>
        </div>

        {/* More from this Seller (Full Width Section) */}
        {relatedProducts.length > 0 && (
          <section className="w-full bg-[var(--bg-surface)] border-t border-[var(--border-color)] py-12 lg:py-16 mt-8">
            <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--border-color)]">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-[var(--text-primary)]">More from {storeName}</h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
                    Discover other items from this store.
                  </p>
                </div>
                <Link
                  href={buildStoreUrl(verifiedSlug)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-[var(--text-primary)] bg-[var(--bg-primary)] hover:bg-[var(--btn-primary-hover)] hover:text-[var(--btn-primary-text)] border border-[var(--border-color)] rounded-xl transition-all shadow-2xs"
                >
                  <span>View All</span>
                  <span>&rarr;</span>
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 sm:gap-6">
                {relatedProducts.map((p, idx) => (
                  <ProductItem
                    key={p.id}
                    product={p as any}
                    index={idx}
                    hrefPrefix={`/${verifiedSlug}`}
                  />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </StoreProvider>
  );
}
