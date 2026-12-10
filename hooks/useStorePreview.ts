"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/api";
import { resolveCurrentSellerSlug } from "@/lib/bannerApi";

export interface PreviewProduct {
  id: string;
  productId: string;
  title: string;
  name: string;
  price: number;
  mainImage: string;
  categoryName: string;
}

export interface PreviewCategory {
  id: string;
  categoryId: string;
  category_id: string;
  name: string;
  categoryName: string;
}

export interface StorePreview {
  name: string;
  slug: string;
  nav: string[];
  heroTitle: string;
  heroSubtitle: string;
  heroButton: string;
  highlights: [string, string];
  products: PreviewProduct[];
  categories: PreviewCategory[];
}

function build(slug: string, storefront: any, banners: any[]): StorePreview {
  const name = storefront?.storeName || storefront?.store?.storeName || storefront?.store?.name || "Your Store";

  const categories: PreviewCategory[] = (storefront?.categories || []).map((c: any, i: number) => {
    const id = String(c.categoryId || c.id || `cat-${i}`);
    const label = c.name || c.categoryName || `Category ${i + 1}`;
    return { id, categoryId: id, category_id: id, name: label, categoryName: label };
  });

  const seen = new Map<string, PreviewProduct>();
  for (const p of [...(storefront?.featuredProducts || []), ...(storefront?.latestProducts || []), ...(storefront?.products || [])]) {
    const id = String(p.productId || p.item_id || p.id || "");
    if (!id || seen.has(id)) continue;
    const title = p.title || p.name || p.productName || id;
    seen.set(id, {
      id,
      productId: id,
      title,
      name: title,
      price: Number(p.price ?? p.rate ?? 0),
      mainImage: p.mainImage || p.imageUrl || p.image || "/product_placeholder.jpg",
      categoryName: p.category?.name || p.categoryName || "",
    });
  }
  const products = Array.from(seen.values());

  const active = banners.filter((b) => b.active !== false && b.isActive !== false);
  const first = active[0];
  const labels = [...active.map((b) => b.title || b.name), ...products.map((p) => p.title)].filter(Boolean);

  return {
    name,
    slug,
    nav: categories.length > 0 ? categories.slice(0, 4).map((c) => c.name) : ["Home", "Shop"],
    heroTitle: first?.title || first?.name || `Welcome to ${name}`,
    heroSubtitle: first?.subtitle || first?.description || `Shop online at ${name}.`,
    heroButton: first?.buttonText || first?.ctaText || "Shop Now",
    highlights: [labels[0] || "New Arrivals", labels[1] || "Best Sellers"],
    products,
    categories,
  };
}

/** The signed-in seller's own storefront content, for the theme previews. */
export function useStorePreview(): StorePreview {
  const [preview, setPreview] = useState<StorePreview>(() => build("", null, []));

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const slug = await resolveCurrentSellerSlug();
      if (!slug) return;
      const read = async (path: string) => {
        const res = await apiClient.get(path, { redirectOn401: false });
        const json = res.ok ? await res.json().catch(() => null) : null;
        return json?.data ?? json;
      };
      const base = `/storefront/${encodeURIComponent(slug)}`;
      const [storefront, bannerData] = await Promise.all([read(base), read(`${base}/banners`)]);
      const banners = bannerData?.banners ?? (Array.isArray(bannerData) ? bannerData : []);
      if (!cancelled) setPreview(build(slug, storefront, banners));
    })().catch((err) => console.warn("Could not load store preview data:", err));
    return () => {
      cancelled = true;
    };
  }, []);

  return preview;
}
