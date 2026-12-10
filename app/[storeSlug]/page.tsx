export const revalidate = 30;

import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getStorefront,
  getSellerDetails,
  getStoreProducts,
  getStoreTheme,
  deduplicateProducts,
  StoreCategory,
  StoreCollection,
} from "@/lib/storefrontApi";
import { buildCollectionUrl, isReservedSlug, formatSlugToName, buildStoreUrl } from "@/lib/storeUrl";
import ProductItem from "@/components/ProductItem";
import StoreBannerCarousel from "@/components/StoreBannerCarousel";
import CategoryShowcase from "@/components/storefront/CategoryShowcase";
import PromoBanners from "@/components/storefront/PromoBanners";
import { normalizeThemeConfiguration, LayoutId } from "@/lib/themeApi";
import { getStoreBanners } from "@/lib/bannerApi";
import { StoreProvider } from "@/context/StoreContext";
import { FaStore } from "react-icons/fa6";
import {
  FiPackage,
  FiLayers,
  FiArrowRight,
  FiStar,
} from "react-icons/fi";

// What each seller layout changes on this page
const LAYOUTS: Record<LayoutId, { banner: "full" | "split" | "compact"; grid: string }> = {
  "standard-grid": { banner: "full", grid: "grid-cols-2 sm:grid-cols-3 md:grid-cols-4" },
  "bento-showcase": { banner: "split", grid: "grid-cols-2 sm:grid-cols-3" },
  "minimal-catalog": { banner: "compact", grid: "grid-cols-2 sm:grid-cols-3" },
};

interface StorefrontPageProps {
  params: Promise<{ storeSlug: string }>;
  searchParams?: Promise<{ search?: string }>;
}

export async function generateMetadata({ params }: StorefrontPageProps) {
  const { storeSlug } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Storefront" };
  }
  const storefront = await getStorefront(storeSlug);
  const sellerData = !storefront?.store ? await getSellerDetails(storeSlug) : null;
  const storeName =
    storefront?.storeName ||
    storefront?.store?.storeName ||
    storefront?.store?.name ||
    sellerData?.storeName ||
    sellerData?.seller?.storeName ||
    formatSlugToName(storeSlug);

  return {
    title: `${storeName} – Official Store`,
    description: `Shop online at ${storeName}.`,
  };
}

export default async function SellerStorefrontPage({ params, searchParams }: StorefrontPageProps) {
  const { storeSlug } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const searchQuery = (resolvedSearchParams?.search || "").trim();

  if (!storeSlug || isReservedSlug(storeSlug)) {
    notFound();
  }

  // 1. Authoritative Store-Scoped API: GET /storefront/:storeSlug
  const storefront = await getStorefront(storeSlug);

  // Fallback to seller details only if storefront.store is not yet provisioned
  const sellerData = !storefront?.store ? await getSellerDetails(storeSlug) : null;

  const seller = sellerData?.seller;
  const store = storefront?.store || seller;

  if (!storefront?.store && !sellerData) {
    notFound();
  }

  // 2. Validate store status: only ACTIVE stores are publicly accessible
  const status = store?.status || seller?.status;
  if (status && status.toUpperCase() !== "ACTIVE") {
    notFound();
  }

  const storeName =
    storefront?.storeName ||
    store?.storeName ||
    store?.name ||
    sellerData?.storeName ||
    seller?.storeName ||
    formatSlugToName(storeSlug);

  const verifiedSlug = store?.slug || storefront?.slug || sellerData?.slug || seller?.slug || storeSlug;

  // 3. Products integration: use store-scoped products from storefront
  const sfProducts = Array.isArray(storefront?.products) ? storefront!.products! : [];
  const featuredProducts = deduplicateProducts(storefront?.featuredProducts || [], verifiedSlug);
  const latestProducts = deduplicateProducts(storefront?.latestProducts || [], verifiedSlug);
  const sellerProducts = sellerData?.products || [];

  const catalog = await getStoreProducts(verifiedSlug);

  const allRawProducts = [
    ...(catalog?.products || []),
    ...(Array.isArray(storefront?.featuredProducts) ? storefront.featuredProducts : []),
    ...(Array.isArray(storefront?.latestProducts) ? storefront.latestProducts : []),
    ...sfProducts,
    ...(sfProducts.length === 0 ? sellerProducts : []),
  ];
  const allStoreProducts = deduplicateProducts(allRawProducts, verifiedSlug);

  // Apply in-store search if query exists
  const products = searchQuery
    ? allStoreProducts.filter((p) => {
        const q = searchQuery.toLowerCase();
        const title = (p.title || p.name || "").toLowerCase();
        const desc = (p.description || "").toLowerCase();
        const cat = (p.category?.name || p.categoryName || "").toLowerCase();
        const sku = (p.sku || "").toLowerCase();
        return title.includes(q) || desc.includes(q) || cat.includes(q) || sku.includes(q);
      })
    : allStoreProducts;

  // 4. Categories integration: use real data.categories from store-scoped API
  const rawCategories: StoreCategory[] = Array.isArray(storefront?.categories) ? (storefront?.categories || []) : [];
  const categories = rawCategories.length > 0
    ? rawCategories
    : Array.from(
        new Map(
          allStoreProducts
            .filter((p) => p.category?.name)
            .map((p) => {
              const catSlug = p.category!.slug || p.category!.name.toLowerCase().replace(/\s+/g, "-");
              return [
                catSlug,
                {
                  id: p.category!.id,
                  categoryId: p.category!.id,
                  name: p.category!.name,
                  slug: catSlug,
                },
              ];
            })
        ).values()
      );

  // 5. Collections integration: use real data.collections from store-scoped API
  const collections: StoreCollection[] = Array.isArray(storefront?.collections) ? (storefront?.collections || []) : [];

  // 6. Navigation integration: use real data.navigation from store-scoped API
  const navigation = Array.isArray(storefront?.navigation) && (storefront?.navigation?.length ?? 0) > 0
    ? (storefront?.navigation || [])
    : [{ label: "Home", href: `/${verifiedSlug}`, type: "home" }];

  // 7. Storefront Banners: GET /storefront/{storeSlug}/banners
  const banners = await getStoreBanners(verifiedSlug);

  // 8. Seller theme: layout and category style are rendered here on the server
  const publishedTheme = await getStoreTheme(verifiedSlug);
  const { layoutId, categoryStyle } = normalizeThemeConfiguration(publishedTheme || storefront?.theme);
  const layout = LAYOUTS[layoutId];

  // Two banners move below "New Arrivals"; the rest stay in the top slider
  const artwork = banners.filter((b) => b.imageUrl.startsWith("/demo/banner-"));
  const promos = banners.length >= 3 ? (artwork.length >= 3 ? artwork : banners).slice(1, 3) : [];
  const sliderBanners = banners.filter((b) => !promos.includes(b));

  const newArrivals = (latestProducts.length > 0 ? latestProducts : allStoreProducts).slice(0, 4);
  const byCategory = categories.map((cat) => ({
    cat,
    items: allStoreProducts.filter((p) => p.category?.name === cat.name),
  }));
  const categoryRows = byCategory.filter((row) => row.items.length > 0).slice(0, 3);
  const categoryImages = Object.fromEntries(
    byCategory
      .map((row) => [row.cat.name, row.items.find((p) => p.mainImage)?.mainImage])
      .filter(([, image]) => image)
  );

  const productRow = (title: string, items: typeof allStoreProducts, href: string) => (
    <section key={title} className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 w-full">
      <div className="flex items-baseline justify-between gap-3 mb-5">
        <h2 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">{title}</h2>
        <Link href={href} className="flex items-center gap-1 text-sm font-bold text-[var(--text-primary)] hover:underline whitespace-nowrap">
          View All <FiArrowRight />
        </Link>
      </div>
      <div className={`grid ${layout.grid} gap-3 sm:gap-5`}>
        {items.map((item, idx) => (
          <ProductItem key={item.id} product={item as any} index={idx} hrefPrefix={`/${verifiedSlug}`} />
        ))}
      </div>
    </section>
  );

  return (
    <StoreProvider
      storeSlug={verifiedSlug}
      storeName={storeName}
      store={store}
      theme={storefront?.theme}
      layout={storefront?.layout}
      navigation={navigation}
      categories={categories}
      collections={collections}
      products={allStoreProducts}
      banners={banners}
    >
      <div className="min-h-screen bg-[var(--bg-primary)] overflow-x-hidden w-full">
        {/* ── Storefront Carousel Banner (API-driven / dynamic slides) ── */}
        {!searchQuery && (
          <StoreBannerCarousel
            banners={sliderBanners}
            storeSlug={verifiedSlug}
            storeName={storeName}
            variant={layout.banner}
          />
        )}

        {!searchQuery && (
          <CategoryShowcase categories={categories} storeSlug={verifiedSlug} variant={categoryStyle} images={categoryImages} />
        )}

        {!searchQuery && newArrivals.length > 0 && productRow("New Arrivals", newArrivals, "#all-products")}

        {!searchQuery && <PromoBanners banners={promos} storeSlug={verifiedSlug} />}

        {!searchQuery &&
          categoryRows.map(({ cat, items }) =>
            productRow(cat.name, items.slice(0, 4), `/${verifiedSlug}/category/${cat.slug || cat.name.toLowerCase().replace(/\s+/g, "-")}`)
          )}

        {/* ── Collections Bar (Horizontally Scrollable without page overflow) ── */}
        {collections.length > 0 && !searchQuery && (
          <section className="bg-[var(--bg-primary)] pt-10">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none py-1 max-w-full">
                <span className="text-xs font-bold text-[var(--text-secondary)] flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 mr-1">
                  <FiLayers className="text-xs text-[var(--text-primary)]" />
                  <span>Collections:</span>
                </span>
                {collections.map((col) => (
                  <Link
                    key={col.slug || col.id}
                    href={buildCollectionUrl(verifiedSlug, col.slug)}
                    className="px-3 py-1 rounded-md bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] border border-[var(--border-color)] text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap flex-shrink-0 transition-colors shadow-2xs"
                  >
                    {col.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Featured Products (if provided by API and not searching) ── */}
        {featuredProducts.length > 0 && !searchQuery && (
          <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 w-full">
            <div className="flex items-center justify-between mb-6 pb-2 border-b border-[var(--border-color)]">
              <div className="flex items-center gap-2">
                <FiStar className="text-amber-500 fill-amber-500 text-sm" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">Featured by {storeName}</h2>
              </div>
              
            </div>
            <div className={`grid ${layout.grid} gap-4 sm:gap-6`}>
              {featuredProducts.map((item, idx) => (
                <ProductItem
                  key={`feat-${item.id}`}
                  product={item as any}
                  index={idx}
                  hrefPrefix={`/${verifiedSlug}`}
                />
              ))}
            </div>
          </section>
        )}

        {/* ── Main Store Catalog / Search Results ── */}
        <main id="all-products" className="scroll-mt-32 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 w-full">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-[var(--border-color)]">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                <FaStore className="text-sm text-[var(--text-primary)]" />
                <span>{searchQuery ? `Search Results in ${storeName}` : "All Products"}</span>
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">                {searchQuery && `Showing products matching "${searchQuery}"`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {searchQuery && (
                <Link
                  href={buildStoreUrl(verifiedSlug)}
                  className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline mr-2"
                >
                  Clear search
                </Link>
              )}
              <span className="text-xs font-bold text-[var(--text-secondary)] bg-[var(--bg-surface)] px-2.5 py-1 rounded-md border border-[var(--border-color)] shadow-2xs">
                {products.length} {products.length === 1 ? "Item" : "Items"}
              </span>
            </div>
          </div>

          {products.length > 0 ? (
            <div className={`grid ${layout.grid} gap-4 sm:gap-6`}>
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
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                {searchQuery ? `No products match "${searchQuery}"` : "No products in store catalog"}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-sm mx-auto">
                {searchQuery
                  ? `Try adjusting your search terms or browse all products in ${storeName}.`
                  : `This seller has not added any products to their storefront yet. Please check back later.`}
              </p>
              {searchQuery && (
                <Link
                  href={buildStoreUrl(verifiedSlug)}
                  className="mt-4 inline-block px-4 py-2 bg-[var(--btn-primary)] text-[var(--btn-primary-text)] text-xs font-bold rounded-lg hover:bg-[var(--btn-primary-hover)] transition-colors"
                >
                  View All {storeName} Products
                </Link>
              )}
            </div>
          )}
        </main>
      </div>
    </StoreProvider>
  );
}
