import ProductItem from "@/components/ProductItem";
import SectionTitle from "@/components/SectionTitle";
import itemsApi, { ZohoItem } from "@/lib/itemsApi";
import React from "react";
import { sanitize } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const SearchPage = async ({ searchParams }: Props) => {
  const sp = await searchParams;
  const searchTerm = typeof sp?.search === "string" ? sp.search : "";
  let products: any[] = [];

  try {
    const items = await itemsApi.getItems({
      keyword: searchTerm,
      viewSize: "50",
    });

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
          category: item.category || item.categoryId || item.categoryName || "",
        };
      });
    }
  } catch {
    products = [];
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <SectionTitle title="Search Products" path="Home / Search" />
      <div className="w-full px-4 sm:px-6 lg:px-8 py-10">
        {searchTerm && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[var(--text-primary)]">
              Search results for &ldquo;{sanitize(searchTerm)}&rdquo;
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Found {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.length > 0 ? (
            products.map((product: any) => (
              <ProductItem key={product.id} product={product} color="black" />
            ))
          ) : (
            <div className="col-span-full bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-12 text-center max-w-md mx-auto my-8">
              <div className="w-16 h-16 rounded-full bg-[var(--hover-bg)] flex items-center justify-center mx-auto mb-4 text-[var(--text-secondary)]">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">No products found</h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Try adjusting your search terms or browse our full catalog in the shop.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;

/*

*/
