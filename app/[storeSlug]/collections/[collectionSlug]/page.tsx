export const revalidate = 30;

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStoreCollection, getStorefront, getSellerDetails, deduplicateProducts } from "@/lib/storefrontApi";
import { buildStoreUrl, isReservedSlug } from "@/lib/storeUrl";
import { StoreProvider } from "@/context/StoreContext";
import { ProductItem } from "@/components";
import { FaStore } from "react-icons/fa6";
import { FiChevronRight, FiPackage } from "react-icons/fi";

interface StoreCollectionPageProps {
  params: Promise<{ storeSlug: string; collectionSlug: string }>;
}

export async function generateMetadata({ params }: StoreCollectionPageProps) {
  const { storeSlug, collectionSlug } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Collection" };
  }
  const [sellerData, storefront] = await Promise.all([
    getSellerDetails(storeSlug),
    getStorefront(storeSlug),
  ]);
  const storeName =
    sellerData?.storeName ||
    sellerData?.seller?.storeName ||
    storefront?.storeName ||
    storefront?.store?.storeName ||
    storeSlug;
  const collectionTitle = collectionSlug.replace(/-/g, " ");

  return {
    title: `${collectionTitle} – ${storeName}`,
    description: `Browse the ${collectionTitle} collection at ${storeName}. Official store catalog on Zoho Ecommerce.`,
  };
}

export default async function StoreCollectionPage({ params }: StoreCollectionPageProps) {
  const { storeSlug, collectionSlug } = await params;

  if (!storeSlug || isReservedSlug(storeSlug)) {
    notFound();
  }

  // 1. Fetch store info from /sellers/:storeSlug and /storefront/:storeSlug in parallel
  const [sellerData, storefront, collectionResult] = await Promise.all([
    getSellerDetails(storeSlug),
    getStorefront(storeSlug),
    getStoreCollection(storeSlug, collectionSlug),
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

  // 3. Store collection and its products
  const rawCollection = collectionResult?.collection;
  const rawProducts = collectionResult?.products || [];

  const collectionName = rawCollection?.name || collectionSlug
    .split("-")
    .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const products = deduplicateProducts(rawProducts);

  return (
    <StoreProvider
      storeSlug={verifiedSlug}
      storeName={storeName}
      theme={storefront?.theme}
      layout={storefront?.layout}
      navigation={storefront?.navigation}
    >
      <div className="min-h-screen bg-[var(--bg-primary)] overflow-x-hidden w-full">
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
            <FiChevronRight className="text-[10px] text-[var(--text-muted)]" />
            <span className="text-[var(--text-secondary)] font-medium">{collectionName}</span>
          </div>
        </div>

        <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full">
          <div className="flex items-center justify-between mb-8 pb-4 border-b border-[var(--border-color)]">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight font-display">
                {collectionName}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Collection from {storeName}
              </p>
            </div>
            <span className="text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-surface)] px-2.5 py-1 rounded-md border border-[var(--border-color)] shadow-2xs">
              {products.length} {products.length === 1 ? "Product" : "Products"}
            </span>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6">
              {products.map((item, idx) => (
                <ProductItem
                  key={item.id}
                  product={item as any}
                  index={idx}
                  hrefPrefix={`/${verifiedSlug}`}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-xl text-[var(--text-secondary)] mx-auto mb-4">
                <FiPackage />
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">No products in this collection</h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto mb-6">
                No products found in &ldquo;{collectionName}&rdquo; for {storeName}.
              </p>
              <Link
                href={buildStoreUrl(verifiedSlug)}
                className="px-5 py-2.5 bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold rounded-xl hover:bg-[var(--btn-primary-hover)] transition-all shadow-2xs"
              >
                Browse All Products
              </Link>
            </div>
          )}
        </main>
      </div>
    </StoreProvider>
  );
}
