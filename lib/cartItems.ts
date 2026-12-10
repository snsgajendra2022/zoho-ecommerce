import type { ProductInCart } from "@/app/_zustand/store";
import { getStoreProducts } from "./storefrontApi";

/** Turns server cart rows into local cart items. The cart API sends no photo, so it comes from the catalog. */
export async function toCartItems(items: any[], storeSlug?: string | null): Promise<ProductInCart[]> {
  const images: Record<string, string> = {};
  if (storeSlug) {
    const catalog = await getStoreProducts(storeSlug).catch(() => null);
    for (const p of (catalog?.products || []) as any[]) {
      const image = p.mainImage || p.imageUrl;
      if (image) images[String(p.productId || p.id)] = image;
    }
  }

  return items.map((item, idx) => {
    const id = String(item.productId || item.orderItemSeqId || `item-${idx}`).trim();
    return {
      id,
      title: String(item.name || "Product item").trim(),
      price: Math.max(0, Number(item.price) || 0),
      image: item.image || images[id] || "/product_placeholder.jpg",
      amount: Math.max(1, Math.round(Number(item.quantity) || 1)),
      storeSlug: item.storeSlug || item.sellerSlug || storeSlug || "default",
    };
  });
}
