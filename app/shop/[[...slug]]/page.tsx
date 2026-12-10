export const dynamic = "force-dynamic";
export const revalidate = 0;

import {
  Filters,
  Pagination,
  Products,
  SortBy,
  SectionTitle,
} from "@/components";
import React from "react";
import { sanitize } from "@/lib/sanitize";

const improveCategoryText = (text: string): string => {
  return text
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const awaitedParams = await params;
  const category = awaitedParams?.slug?.[0];
  const title = category ? improveCategoryText(category) : "All Products";
  return {
    title: `${title} – Zoho Ecommerce`,
    description: `Browse our ${title.toLowerCase()} collection with the best prices and free shipping.`,
  };
}

const ShopPage = async ({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const awaitedParams = await params;
  const awaitedSearchParams = await searchParams;

  const categoryLabel =
    awaitedParams?.slug && awaitedParams.slug[0]?.length > 0
      ? sanitize(improveCategoryText(awaitedParams.slug[0]))
      : "All Products";

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Page Banner */}
      <SectionTitle title={categoryLabel} path={`Home / Shop / ${categoryLabel}`} />

      <div className="w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-start">
          {/* Sidebar filters */}
          <aside className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-5 h-fit sticky top-24 shadow-sm">
            <Filters />
          </aside>

          {/* Main content */}
          <div className="flex flex-col gap-6">
            {/* Top bar: heading + sort */}
            <div className="flex items-center justify-between bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] px-6 py-4 shadow-sm">
              <h2 className="font-bold text-lg text-[var(--text-primary)]">
                {categoryLabel}
              </h2>
              <SortBy />
            </div>

            {/* Products grid */}
            <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-color)] p-6 shadow-sm">
              <Products params={awaitedParams} searchParams={awaitedSearchParams} />
              <div className="mt-8 border-t border-[var(--border-color)] pt-6 flex justify-center">
                <Pagination />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShopPage;
