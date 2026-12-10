import { NextRequest, NextResponse } from "next/server";
import itemsApi, { ZohoItem } from "@/lib/itemsApi";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || searchParams.get("search") || "";

    const items = await itemsApi.getItems({
      keyword: query,
      viewSize: "50",
    });

    const products = Array.isArray(items)
      ? items.map((item: ZohoItem, index: number) => {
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
        })
      : [];

    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Search failed" },
      { status: 500 }
    );
  }
}
