// *********************
// Role of the component: Dynamic client component for single product page
// Name of the component: SingleProductDynamicFields.tsx
// Version: 7.0 – Store-Scoped Modern Ecommerce
// *********************

"use client";
import React, { useState } from "react";
import QuantityInput from "./QuantityInput";
import AddToCartSingleProductBtn from "./AddToCartSingleProductBtn";
import BuyNowSingleProductBtn from "./BuyNowSingleProductBtn";
import { useStore } from "@/context/StoreContext";

const SingleProductDynamicFields = ({
  product,
  storeSlug,
}: {
  product: any;
  storeSlug?: string;
}) => {
  const storeContext = useStore();
  const effectiveStoreSlug = storeSlug || product?.storeSlug || storeContext?.storeSlug || undefined;
  const [quantityCount, setQuantityCount] = useState<number>(1);

  return (
    <div className="space-y-4">
      <QuantityInput
        quantityCount={quantityCount}
        setQuantityCount={setQuantityCount}
      />
      {Boolean(product.inStock) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <AddToCartSingleProductBtn
            quantityCount={quantityCount}
            product={product}
            storeSlug={effectiveStoreSlug}
          />
          <BuyNowSingleProductBtn
            quantityCount={quantityCount}
            product={product}
            storeSlug={effectiveStoreSlug}
          />
        </div>
      )}
    </div>
  );
};

export default SingleProductDynamicFields;
