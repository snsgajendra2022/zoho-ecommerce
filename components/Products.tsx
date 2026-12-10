// *********************
// Role of the component: Showing products on the shop page with applied filter and sort
// Name of the component: Products.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

import React from "react";
import ProductItem from "./ProductItem";
import itemsApi, { ZohoItem } from "@/lib/itemsApi";
import { FiInbox } from "react-icons/fi";

const Products = async ({
  params,
  searchParams,
}: {
  params: { slug?: string[] };
  searchParams: { [key: string]: string | string[] | undefined };
}) => {
  const inStockNum = searchParams?.outOfStock === "true" ? 0 : 1;
  const page = searchParams?.page ? Number(searchParams?.page) : 1;
  const viewIndex = String(Math.max(0, page - 1));

  let products: any[] = [];

  const categoryParam =
    (typeof searchParams?.categoryId === "string" ? searchParams.categoryId : null) ||
    (typeof searchParams?.id === "string" ? searchParams.id : null);
  const slugParam = params?.slug?.[0];

  try {
    let items: any[] = [];

    if (categoryParam) {
      const catData = await itemsApi.getProductsByCategory(categoryParam).catch(() => null);
      items = catData?.products || catData?.categories?.[0]?.products || [];
    } else if (slugParam && slugParam !== "all" && slugParam !== "all-products") {
      const catData = await itemsApi.getProductsByCategory(slugParam).catch(() => null);
      const catProducts = catData?.products || catData?.categories?.[0]?.products;
      if (Array.isArray(catProducts) && catProducts.length > 0) {
        items = catProducts;
      } else {
        items = await itemsApi.getItems({
          viewSize: "50",
          viewIndex,
          keyword: typeof searchParams?.search === "string" ? searchParams.search : "",
        });
      }
    } else {
      items = await itemsApi.getItems({
        viewSize: "24",
        viewIndex,
        keyword: typeof searchParams?.search === "string" ? searchParams.search : "",
      });
    }

    if (Array.isArray(items)) {
      products = items.map((item: any, index: number) => {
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
          category: item.category?.name || item.category || item.categoryId || item.categoryName || "",
        };
      });

      // Secondary fallback filter if items was from generic getItems
      if (!categoryParam && slugParam && slugParam !== "all" && slugParam !== "all-products") {
        const categorySlug = slugParam.toLowerCase();
        products = products.filter((p) => {
          const cat = String(p.category || "").toLowerCase();
          const title = String(p.title || "").toLowerCase();
          return cat.includes(categorySlug) || title.includes(categorySlug);
        });
      }

      // Price filter
      if (searchParams?.price) {
        const maxPrice = Number(searchParams.price);
        if (!isNaN(maxPrice) && maxPrice > 0) {
          products = products.filter((p) => p.price <= maxPrice);
        }
      }

      // Stock filter
      const filterInStock = searchParams?.inStock === "true";
      const filterOutOfStock = searchParams?.outOfStock === "true";
      if (filterInStock && !filterOutOfStock) {
        products = products.filter((p) => Boolean(p.inStock));
      } else if (!filterInStock && filterOutOfStock) {
        products = products.filter((p) => !p.inStock);
      }

      // Sort
      const sort = typeof searchParams?.sort === "string" ? searchParams.sort : "defaultSort";
      if (sort === "lowPrice") {
        products.sort((a, b) => a.price - b.price);
      } else if (sort === "highPrice") {
        products.sort((a, b) => b.price - a.price);
      } else if (sort === "titleAsc") {
        products.sort((a, b) => a.title.localeCompare(b.title));
      } else if (sort === "titleDesc") {
        products.sort((a, b) => b.title.localeCompare(a.title));
      }
    }
  } catch {
    products = [];
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] w-full">
        <div className="w-14 h-14 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-color)] flex items-center justify-center text-[var(--text-secondary)] text-2xl mb-4">
          <FiInbox />
        </div>
        <h3 className="text-base font-bold text-[var(--text-primary)] mb-1">No products found</h3>
        <p className="text-xs text-[var(--text-secondary)] max-w-sm">
          There are currently no products available matching your search or filter criteria.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {products.map((product: any, index: number) => (
        <ProductItem key={product.id || index} product={product} index={index} />
      ))}
    </div>
  );
};

export default Products;
