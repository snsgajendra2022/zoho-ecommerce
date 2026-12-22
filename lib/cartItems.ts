import { useProductStore, type ProductInCart } from "@/app/_zustand/store";
import { getStoreProducts } from "./storefrontApi";

/** Turns server cart rows into local cart items. The cart API sends no photo, so it comes from the catalog. */
export async function toCartItems(items: any[], storeSlug?: string | null): Promise<ProductInCart[]> {
  const images: Record<string, string> = {};
  const slugs: Record<string, string> = {};
  if (storeSlug) {
    const catalog = await getStoreProducts(storeSlug).catch(() => null);
    for (const p of (catalog?.products || []) as any[]) {
      const image = p.mainImage || p.imageUrl;
      if (image) images[String(p.productId || p.id)] = image;
      if (p.slug) slugs[String(p.productId || p.id)] = p.slug;
    }
  }

  // The catalog lists parents only, so for a variant keep what was noted when it was added
  const known = new Map(useProductStore.getState().products.map((p) => [p.id, p]));

  return items.map((item, idx) => {
    const id = String(item.productId || item.orderItemSeqId || `item-${idx}`).trim();
    const local = known.get(id);
    const parentId = String(item.parentProductId || local?.parentProductId || "");
    const attributes = item.attributes && Object.keys(item.attributes).length ? item.attributes : local?.attributes;
    return {
      id,
      attributes,
      parentProductId: parentId || undefined,
      slug: item.slug || slugs[id] || slugs[parentId] || local?.slug,
      title: String(item.name || "Product item").trim(),
      price: Math.max(0, Number(item.price) || 0),
      image: item.image || item.imageUrl || images[id] || images[parentId] || local?.image || "/product_placeholder.jpg",
      amount: Math.max(1, Math.round(Number(item.quantity) || 1)),
      storeSlug: item.storeSlug || item.sellerSlug || storeSlug || "default",
    };
  });
}
