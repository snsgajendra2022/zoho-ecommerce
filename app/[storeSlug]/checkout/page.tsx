export const revalidate = 30;

import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loader } from "@/components/Loader";
import { CheckoutModule } from "@/components/modules/checkout/CheckoutModule";
import { getStorefront, getSellerDetails } from "@/lib/storefrontApi";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";
import { StoreProvider } from "@/context/StoreContext";

interface StoreCheckoutPageProps {
  params: Promise<{ storeSlug: string }>;
}

export async function generateMetadata({ params }: StoreCheckoutPageProps) {
  const { storeSlug } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Checkout" };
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
    title: `Checkout – ${storeName}`,
    description: `Complete your order securely with ${storeName} on Zoho Ecommerce.`,
  };
}

export default async function StoreCheckoutPage({ params }: StoreCheckoutPageProps) {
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
      <Suspense
        fallback={
          <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center">
            <Loader />
          </div>
        }
      >
        <CheckoutModule storeSlug={storeSlug} />
      </Suspense>
    </StoreProvider>
  );
}
