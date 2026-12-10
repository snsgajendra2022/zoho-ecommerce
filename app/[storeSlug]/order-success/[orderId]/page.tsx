export const revalidate = 30;

import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loader } from "@/components/Loader";
import { OrderSuccessModule } from "@/components/modules/order-success/OrderSuccessModule";
import { getStorefront, getSellerDetails } from "@/lib/storefrontApi";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";
import { StoreProvider } from "@/context/StoreContext";

interface StoreOrderSuccessWithIdProps {
  params: Promise<{ storeSlug: string; orderId: string }>;
}

export async function generateMetadata({ params }: StoreOrderSuccessWithIdProps) {
  const { storeSlug, orderId } = await params;
  if (!storeSlug || isReservedSlug(storeSlug)) {
    return { title: "Order Confirmed" };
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
    title: `Order #${orderId} Confirmed – ${storeName}`,
    description: `Order #${orderId} with ${storeName} has been confirmed.`,
  };
}

export default async function StoreOrderSuccessWithIdPage({
  params,
}: StoreOrderSuccessWithIdProps) {
  const { storeSlug, orderId } = await params;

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
          <div className="min-h-[80vh] flex items-center justify-center">
            <Loader />
          </div>
        }
      >
        <OrderSuccessModule storeSlug={storeSlug} orderId={orderId} />
      </Suspense>
    </StoreProvider>
  );
}
