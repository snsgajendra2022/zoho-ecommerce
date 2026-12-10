// *********************
// Role of the component: Featured products section – "Top Picks For You"
// Name of the component: ProductsSection.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

import React from "react";
import ProductItem from "./ProductItem";
import Link from "next/link";
import itemsApi, { ZohoItem } from "@/lib/itemsApi";
import { FiArrowRight } from "react-icons/fi";

const ProductsSection = async () => {
  let products: any[] = [];

  try {
    const items = await itemsApi.getItems({ viewSize: "20", viewIndex: "0", keyword: "" });
    if (Array.isArray(items)) {
      products = items.map((item: ZohoItem, index: number) => {
        const pid = String(item.productId || item.item_id || item.id || `item-${index}`).trim();
        return {
          id: pid,
          productId: pid,
          title: item.name || item.internalName || `Item ${pid}`,
          name: item.name || item.internalName || `Item ${pid}`,
          sku: item.sku || pid,
          price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
          inStock: item.stock_on_hand !== undefined ? Number(item.stock_on_hand) > 0 : 1,
          mainImage: item.mainImage || item.image || "/product_placeholder.jpg",
          slug: pid,
        };
      });
    }
  } catch {
    products = [];
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="py-14 px-6 lg:px-12 bg-white border-b border-[#E5E5E5]">
      <div className="w-full">
        {/* Section header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#E5E5E5]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373] block mb-0.5">
              Featured Devices
            </span>
            <h2 className="text-2xl lg:text-3xl font-bold font-display text-[#171717]">
              Top Picks For You
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#171717] hover:underline transition-colors group"
          >
            <span>View All Products</span>
            <FiArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.slice(0, 8).map((product: any, index: number) => (
            <ProductItem key={product.id || index} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProductsSection;
