export const revalidate = 30;

import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { SectionTitle } from "@/components";
import { Loader } from "@/components/Loader";
import { CartModule } from "@/components/modules/cart";
import { getStorefront, getSellerDetails } from "@/lib/storefrontApi";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";
import { StoreProvider } from "@/context/StoreContext";

interface StoreCartPageProps {
  params: Promise<{ storeSlug: string }>;
}

export async function generateMetadata({ params }: StoreCartPageProps) {
  const { storeSlug } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Cart" };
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
    title: `Shopping Cart – ${storeName}`,
    description: `Review your shopping cart items for ${storeName} on Zoho Ecommerce.`,
  };
}

export default async function StoreCartPage({ params }: StoreCartPageProps) {
  const { storeSlug } = await params;

  if (!storeSlug || isReservedSlug(storeSlug)) {
    notFound();
  }

  const [storefront, sellerData] = await Promise.all([
    getStorefront(storeSlug),
    getSellerDetails(storeSlug),
  ]);

  const seller = sellerData?.seller;
  const storeExists = Boolean(storefront?.store || seller);
  if (!storeExists) {
    notFound();
  }

  const storeName =
    storefront?.storeName ||
    storefront?.store?.storeName ||
    storefront?.store?.name ||
    sellerData?.storeName ||
    sellerData?.seller?.storeName ||
    formatSlugToName(storeSlug);

  return (
    <StoreProvider
      storeSlug={storeSlug}
      storeName={storeName}
      store={storefront?.store || seller}
      theme={storefront?.theme}
      layout={storefront?.layout}
      navigation={storefront?.navigation}
      categories={storefront?.categories}
      collections={storefront?.collections}
      featuredProducts={storefront?.featuredProducts}
      latestProducts={storefront?.latestProducts}
    >
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <SectionTitle title="Shopping Cart" path={`${storeName} / Cart`} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          <Suspense fallback={<Loader />}>
            <CartModule />
          </Suspense>
        </div>
      </div>
    </StoreProvider>
  );
}
