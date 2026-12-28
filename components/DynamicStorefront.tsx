"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  useThemeStore,
  themePresetsList,
  layoutPresetsList,
} from "@/app/_zustand/themeStore";
import apiClient from "@/lib/api";
import itemsApi, { ZohoItem } from "@/lib/itemsApi";
import cartApi from "@/lib/cartApi";
import { formatPrice } from "@/lib/money";
import { useProductStore } from "@/app/_zustand/store";
import {
  FiArrowRight,
  FiStar,
  FiTruck,
  FiShield,
  FiHeadphones,
  FiRefreshCw,
  FiHeart,
  FiShoppingCart,
  FiCheck,
  FiSliders,
} from "react-icons/fi";
import toast from "react-hot-toast";

export function resolveImageSrc(src?: string | null): string {
  if (!src || typeof src !== "string" || !src.trim()) {
    return "/product_placeholder.jpg";
  }
  const trimmed = src.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  const clean = trimmed.replace(/^\/+/, "");
  return `/${clean || "product_placeholder.jpg"}`;
}

export default function DynamicStorefront() {
  const { themeId, layoutId, categoryStyle, fontFamily, borderRadius } = useThemeStore();
  const { addToCart } = useProductStore();

  const [mounted, setMounted] = useState(false);
  const [selectedPillCategory, setSelectedPillCategory] = useState<string>("all");
  const [activeSlide, setActiveSlide] = useState(0);
  const [products, setProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategoryDetails, setSelectedCategoryDetails] = useState<any>(null);
  const [loadingCategory, setLoadingCategory] = useState<boolean>(false);

  // Trigger GET rest/products/by-category?input={"id":"...","categoryId":"..."} when selecting a category
  const handleCategoryClick = async (cat: { id?: string | number; categoryId?: string | number; category_id?: string | number; name?: string; categoryName?: string }) => {
    const rawCatId = cat.categoryId || cat.id || cat.category_id || cat.name;
    if (!rawCatId) return;

    const catIdStr = String(rawCatId).trim();
    if (catIdStr.toLowerCase() === "all") {
      setSelectedPillCategory("all");
      setSelectedCategoryDetails(null);
      if (allProducts.length > 0) {
        setProducts(allProducts);
      }
      return;
    }

    const catName = cat.name || cat.categoryName || catIdStr;
    setSelectedPillCategory(catName);
    setLoadingCategory(true);

    try {
      const inputObj = {
        id: catIdStr,
        categoryId: catIdStr,
      };
      const inputParam = encodeURIComponent(JSON.stringify(inputObj));
      const response = await apiClient.get(`/products/by-category?input=${inputParam}`);
      if (response.ok) {
        const resData = await response.json().catch(() => null);
        const data = resData?.data || resData;
        setSelectedCategoryDetails(data);

        const list = data?.products || data?.categories?.[0]?.products;
        if (Array.isArray(list)) {
          const mapped = list.map((item: any, index: number) => {
            const pid = String(item.productId || item.item_id || item.id || `item-${index}`).trim();
            return {
              id: pid,
              productId: pid,
              title: item.name || item.internalName || `Item ${pid}`,
              name: item.name || item.internalName || `Item ${pid}`,
              sku: item.sku || pid,
              price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
              inStock: item.stock_on_hand !== undefined ? Number(item.stock_on_hand) > 0 : 1,
              mainImage: resolveImageSrc(item.mainImage || item.image),
              slug: pid,
              category: item.category?.name || item.categoryName || data?.categoryName || catName,
            };
          });
          setProducts(mapped);
        } else {
          setProducts([]);
        }
      }
    } catch (err) {
      console.error(`Error loading category ${catIdStr}:`, err);
    } finally {
      setLoadingCategory(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const loadStorefrontData = async () => {
      try {
        const [prodRes, catRes] = await Promise.allSettled([
          itemsApi.getItems({ viewSize: "50", viewIndex: "0", keyword: "" }),
          apiClient.get("/categories"),
        ]);

        if (prodRes.status === "fulfilled" && Array.isArray(prodRes.value)) {
          const list = prodRes.value.map((item: ZohoItem, index: number) => {
            const pid = String(item.productId || item.item_id || item.id || `item-${index}`).trim();
            return {
              id: pid,
              productId: pid,
              title: item.name || item.internalName || `Item ${pid}`,
              name: item.name || item.internalName || `Item ${pid}`,
              sku: item.sku || pid,
              price: typeof item.price === "number" ? item.price : Number(item.rate || item.price || 0),
              inStock: item.stock_on_hand !== undefined ? Number(item.stock_on_hand) > 0 : 1,
              mainImage: resolveImageSrc(item.mainImage || item.image),
              slug: pid,
            };
          });
          setProducts(list);
          setAllProducts(list);
        }

        if (catRes.status === "fulfilled" && catRes.value.ok) {
          const c = await catRes.value.json().catch(() => null);
          const list = c?.data?.categories || c?.categories || c?.data || (Array.isArray(c) ? c : []);
          const normalized = list.map((item: any, idx: number) => {
            if (typeof item === "string") {
              return { id: item, categoryId: item, category_id: item, name: item, categoryName: item };
            }
            const catId = String(item.id || item.categoryId || item.category_id || `cat-${idx}`);
            return {
              id: catId,
              categoryId: String(item.categoryId || item.id || item.category_id || catId),
              category_id: String(item.category_id || item.categoryId || item.id || catId),
              name: item.name || item.categoryName || `Category ${idx + 1}`,
              categoryName: item.categoryName || item.name || `Category ${idx + 1}`,
            };
          });
          setCategories(normalized);
        }
      } catch (e) { }
    };

    loadStorefrontData();
  }, []);

  const activeTheme =
    themePresetsList.find((t) => t.id === themeId) || themePresetsList[0];
  const activeLayout =
    layoutPresetsList.find((l) => l.id === layoutId) || layoutPresetsList[0];
  const effectiveCategoryStyle = categoryStyle || activeLayout.categoryStyle || "circle";

  const handleAddToCart = async (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!product) {
      toast.error("Product information is missing");
      return;
    }

    const productId = String(product.productId || product.id || "").trim();
    if (!productId) {
      toast.error("Invalid product ID");
      return;
    }

    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (!token) {
      toast.error("Please log in to add items to your cart");
      if (typeof window !== "undefined") {
        window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
      }
      return;
    }

    try {
      const res = await cartApi.updateCart({
        productId,
        quantity: "1",
        price: String(product.price ?? "0.00"),
        name: String(product.title || product.productName || ""),
      });

      if (res.ok) {
        addToCart({
          id: productId,
          title: product.title || product.productName,
          price: product.price,
          image: product.mainImage,
          amount: 1,
        });
        toast.success(`Added ${product.title || product.productName} to cart! 🛒`);
      } else if (res.status !== 401) {
        toast.error(res.error || "Failed to add product to cart");
      }
    } catch {
      toast.error("Network error adding to cart");
    }
  };

  // Filtered products reflects the loaded products from all or selected category
  const filteredProducts = products;

  const heroSlides = [
    {
      badge: "Flagship 2026 Release",
      title: "MacBook Pro 16\" M3 Max",
      subtitle: "Aerospace-grade computing power with 36GB unified memory and Liquid Retina XDR display.",
      image: "/macbook pro 16.png",
      price: "₹3,499",
      link: "/product/macbook-pro-16-m3-max",
    },
    {
      badge: "Studio Acoustics",
      title: "Sony WH-1000XM5 ANC",
      subtitle: "Dual-engine active noise cancellation with 30-hour battery life and studio clarity.",
      image: "/sony wh-1000xm5.png",
      price: "₹399",
      link: "/product/sony-wh-1000xm5",
    },
    {
      badge: "Titanium Precision",
      title: "Apple iPhone 15 Pro Max",
      subtitle: "Custom titanium alloy frame with A17 Pro gaming chip and 5x optical telephoto lens.",
      image: "/iphone 15 pro max.png",
      price: "₹1,199",
      link: "/product/apple-iphone-15-pro-max",
    },
  ];

  const currentSlide = heroSlides[activeSlide];

  return (
    <div
      className="min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: activeTheme.colors.bg,
        color: activeTheme.colors.text,
        fontFamily:
          fontFamily === "Outfit"
            ? "var(--font-outfit), sans-serif"
            : fontFamily === "System"
              ? "system-ui, -apple-system, sans-serif"
              : "var(--font-inter), sans-serif",
      }}
    >
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. HERO SECTION: DYNAMICALLY SWITCHES BASED ON LAYOUT ARCHITECTURE */}
      {/* ───────────────────────────────────────────────────────────── */}
      {activeLayout.heroStyle === "slider" && (
        <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 pt-6 pb-4">
          <div
            className="relative rounded-3xl border overflow-hidden transition-all duration-300 shadow-sm"
            style={{
              backgroundColor: activeTheme.colors.card,
              borderColor: activeTheme.colors.border,
              borderRadius: borderRadius || "16px",
            }}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 lg:p-16 min-h-[480px]">
              <div className="lg:col-span-7 space-y-5 z-10">
                <div className="inline-flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-xs"
                    style={{
                      backgroundColor: activeTheme.colors.badgeBg,
                      color: activeTheme.colors.badgeText,
                    }}
                  >
                    {currentSlide.badge}
                  </span>
                  <span
                    className="text-xs font-semibold"
                    style={{ color: activeTheme.colors.subtext }}
                  >
                    Direct Authorized Warranty
                  </span>
                </div>

                <h1
                  className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight"
                  style={{ color: activeTheme.colors.text }}
                >
                  {currentSlide.title}
                </h1>

                <p
                  className="text-sm sm:text-base leading-relaxed max-w-xl"
                  style={{ color: activeTheme.colors.subtext }}
                >
                  {currentSlide.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    href={currentSlide.link}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm transition-transform active:scale-95 shadow-subtle"
                    style={{
                      backgroundColor: activeTheme.colors.button,
                      color: activeTheme.colors.buttonText,
                      borderRadius: borderRadius || "12px",
                    }}
                  >
                    <span>Shop Now • {currentSlide.price}</span>
                    <FiArrowRight className="text-sm" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm border transition-colors hover:opacity-80"
                    style={{
                      borderColor: activeTheme.colors.border,
                      color: activeTheme.colors.text,
                      borderRadius: borderRadius || "12px",
                      backgroundColor: activeTheme.colors.bg,
                    }}
                  >
                    <span>View All Catalog</span>
                  </Link>
                </div>

                {/* Slider Dots */}
                <div className="flex items-center gap-2 pt-4">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-2 transition-all duration-300 rounded-full ${activeSlide === idx ? "w-8" : "w-2.5 opacity-40 hover:opacity-75"
                        }`}
                      style={{
                        backgroundColor: activeTheme.colors.button,
                      }}
                      aria-label={`Slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>

              {/* Slide Image Showcase */}
              <div className="lg:col-span-5 flex items-center justify-center p-4 relative">
                <div
                  className="w-72 h-72 sm:w-96 sm:h-96 rounded-2xl flex items-center justify-center p-6 border transition-all duration-500 shadow-sm"
                  style={{
                    backgroundColor: activeTheme.colors.bg,
                    borderColor: activeTheme.colors.border,
                    borderRadius: borderRadius || "20px",
                  }}
                >
                  {/* <Image
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    width={380}
                    height={380}
                    priority
                    className="max-h-full w-auto object-contain drop-shadow-md transition-transform hover:scale-105 duration-300"
                  /> */}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Split Hero Layout */}
      {activeLayout.heroStyle === "split" && (
        <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 pt-6 pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1 */}
            <div
              className="p-8 sm:p-12 rounded-3xl border flex flex-col justify-between shadow-sm min-h-[420px]"
              style={{
                backgroundColor: activeTheme.colors.card,
                borderColor: activeTheme.colors.border,
                borderRadius: borderRadius || "20px",
              }}
            >
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.badgeBg,
                    color: activeTheme.colors.badgeText,
                  }}
                >
                  Pro Studio Hardware
                </span>
                <h2
                  className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight"
                  style={{ color: activeTheme.colors.text }}
                >
                  MacBook Pro 16&quot; M3 Max
                </h2>
                <p
                  className="text-xs sm:text-sm mt-3 leading-relaxed max-w-md"
                  style={{ color: activeTheme.colors.subtext }}
                >
                  Massive compute performance for visual creators and engineering powerhouses.
                </p>
              </div>

              <div className="flex items-center justify-between mt-8 pt-4 border-t" style={{ borderColor: activeTheme.colors.border }}>
                <div>
                  <span className="text-xs block" style={{ color: activeTheme.colors.subtext }}>From</span>
                  <span className="text-xl font-bold font-display" style={{ color: activeTheme.colors.text }}>₹3,499</span>
                </div>
                <Link
                  href="/product/macbook-pro-16-m3-max"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-transform active:scale-95"
                  style={{
                    backgroundColor: activeTheme.colors.button,
                    color: activeTheme.colors.buttonText,
                    borderRadius: borderRadius || "10px",
                  }}
                >
                  Explore MacBook →
                </Link>
              </div>
            </div>

            {/* Card 2 */}
            <div
              className="p-8 sm:p-12 rounded-3xl border flex flex-col justify-between shadow-sm min-h-[420px]"
              style={{
                backgroundColor: activeTheme.colors.card,
                borderColor: activeTheme.colors.border,
                borderRadius: borderRadius || "20px",
              }}
            >
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 shadow-xs"
                  style={{
                    backgroundColor: activeTheme.colors.badgeBg,
                    color: activeTheme.colors.badgeText,
                  }}
                >
                  Audiophile Noise-Canceling
                </span>
                <h2
                  className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight"
                  style={{ color: activeTheme.colors.text }}
                >
                  Sony WH-1000XM5 Studio
                </h2>
                <p
                  className="text-xs sm:text-sm mt-3 leading-relaxed max-w-md"
                  style={{ color: activeTheme.colors.subtext }}
                >
                  Dual processor dynamic noise cancellation with crystal-clear hands-free calls.
                </p>
              </div>

              <div className="flex items-center justify-between mt-8 pt-4 border-t" style={{ borderColor: activeTheme.colors.border }}>
                <div>
                  <span className="text-xs block" style={{ color: activeTheme.colors.subtext }}>From</span>
                  <span className="text-xl font-bold font-display" style={{ color: activeTheme.colors.text }}>₹399</span>
                </div>
                <Link
                  href="/product/sony-wh-1000xm5"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-transform active:scale-95"
                  style={{
                    backgroundColor: activeTheme.colors.button,
                    color: activeTheme.colors.buttonText,
                    borderRadius: borderRadius || "10px",
                  }}
                >
                  Discover Acoustics →
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Minimalist Catalog Banner */}
      {activeLayout.heroStyle === "minimal-banner" && (
        <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 pt-6 pb-4">
          <div
            className="p-6 sm:p-10 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-sm"
            style={{
              backgroundColor: activeTheme.colors.card,
              borderColor: activeTheme.colors.border,
              borderRadius: borderRadius || "16px",
            }}
          >
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: activeTheme.colors.subtext }}>
                  Minimalist Flagship Catalog
                </span>
              </div>
              <h1
                className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{ color: activeTheme.colors.text }}
              >
                Curated Electronics &amp; Computing Hardware
              </h1>
              <p
                className="text-xs sm:text-sm mt-1.5 max-w-xl"
                style={{ color: activeTheme.colors.subtext }}
              >
                High-contrast catalog verified for authentic warranties, express shipping, and factory-sealed packages.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <span
                className="px-4 py-2 rounded-xl text-xs font-bold border shadow-xs"
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                  color: activeTheme.colors.text,
                }}
              >
                {products.length} Verified Units In Stock
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. CATEGORY PRESENTATION: ACCORDING TO SELECTED LAYOUT */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              className="text-lg sm:text-xl font-bold tracking-tight uppercase"
              style={{ color: activeTheme.colors.text }}
            >
              Shop By Category
            </h2>
            <p className="text-xs mt-0.5" style={{ color: activeTheme.colors.subtext }}>
              Explore certified hardware lines and gear
            </p>
          </div>
          <Link
            href="/shop"
            className="text-xs font-bold hover:underline flex items-center gap-1 transition-colors"
            style={{ color: activeTheme.colors.text }}
          >
            <span>All Categories</span>
            <FiArrowRight className="text-xs" />
          </Link>
        </div>

        {/* Circular Categories */}
        {effectiveCategoryStyle === "circle" && (
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth">
            {(categories.length > 0 ? categories : []).map((cat) => {
              const isSelected = selectedPillCategory === (cat.name || cat.categoryName || cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    handleCategoryClick(cat);
                    const el = document.getElementById("product-showcase");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`flex flex-col items-center flex-shrink-0 group cursor-pointer transition-all ${isSelected ? "scale-105" : ""
                    }`}
                >
                  <div
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border flex items-center justify-center p-4 transition-all duration-200 group-hover:scale-105 shadow-xs"
                    style={{
                      backgroundColor: isSelected ? activeTheme.colors.button : activeTheme.colors.card,
                      borderColor: isSelected ? activeTheme.colors.button : activeTheme.colors.border,
                      boxShadow: isSelected ? `0 0 0 2px ${activeTheme.colors.border}` : undefined,
                    }}
                  >
                    <span className="text-2xl">📱</span>
                  </div>
                  <span
                    className="text-xs font-bold mt-2.5 capitalize text-center"
                    style={{
                      color: isSelected ? activeTheme.colors.text : activeTheme.colors.subtext,
                    }}
                  >
                    {cat.name?.replace("-", " ") || "Category"}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Bento Categories */}
        {effectiveCategoryStyle === "bento" && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {(categories.length > 0 ? categories : []).map((cat) => {
              const isSelected = selectedPillCategory === (cat.name || cat.categoryName || cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    handleCategoryClick(cat);
                    const el = document.getElementById("product-showcase");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="p-4 rounded-2xl border flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-1 shadow-xs text-left"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: isSelected ? activeTheme.colors.button : activeTheme.colors.border,
                    borderRadius: borderRadius || "16px",
                    boxShadow: isSelected ? `0 0 0 2px ${activeTheme.colors.border}` : undefined,
                  }}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center p-2 border"
                    style={{
                      backgroundColor: isSelected ? activeTheme.colors.button : activeTheme.colors.bg,
                      borderColor: activeTheme.colors.border,
                    }}
                  >
                    <span className="text-xl">💻</span>
                  </div>
                  <div>
                    <h3
                      className="text-xs sm:text-sm font-bold capitalize truncate"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {cat.name?.replace("-", " ") || "Category"}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Pill Navigation Filter */}
        {effectiveCategoryStyle === "pill-scroll" && (
          <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-hide scroll-smooth">
            <button
              type="button"
              onClick={() => handleCategoryClick({ id: "all", name: "all" })}
              className="px-4 py-2 rounded-xl text-xs font-bold flex-shrink-0 transition-all shadow-xs"
              style={{
                backgroundColor: selectedPillCategory === "all"
                  ? activeTheme.colors.button
                  : activeTheme.colors.card,
                color: selectedPillCategory === "all"
                  ? activeTheme.colors.buttonText
                  : activeTheme.colors.text,
                border: `1px solid ${activeTheme.colors.border}`,
                borderRadius: borderRadius || "10px",
              }}
            >
              All Hardware
            </button>
            {categories.map((cat) => {
              const isSelected = selectedPillCategory === (cat.name || cat.categoryName || cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    handleCategoryClick(cat);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold flex-shrink-0 transition-all shadow-xs"
                  style={{
                    backgroundColor: isSelected
                      ? activeTheme.colors.button
                      : activeTheme.colors.card,
                    color: isSelected
                      ? activeTheme.colors.buttonText
                      : activeTheme.colors.text,
                    border: `1px solid ${activeTheme.colors.border}`,
                    borderRadius: borderRadius || "10px",
                  }}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Luxury Featured Card Grid */}
        {effectiveCategoryStyle === "card-grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {(categories.length > 0 ? categories : []).slice(0, 6).map((cat) => {
              const isSelected = selectedPillCategory === (cat.name || cat.categoryName || cat.id);
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => {
                    handleCategoryClick(cat);
                    const el = document.getElementById("product-showcase");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group relative p-6 rounded-2xl border flex items-center justify-between overflow-hidden transition-all duration-300 hover:shadow-subtle hover:-translate-y-0.5 text-left"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: isSelected ? activeTheme.colors.button : activeTheme.colors.border,
                    borderRadius: borderRadius || "16px",
                    boxShadow: isSelected ? `0 0 0 2px ${activeTheme.colors.border}` : undefined,
                  }}
                >
                  <div className="space-y-2 z-10">
                    <h3
                      className="text-base font-extrabold capitalize group-hover:underline"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {cat.name?.replace("-", " ") || "Category"}
                    </h3>
                    <p
                      className="text-xs font-medium flex items-center gap-1"
                      style={{ color: activeTheme.colors.subtext }}
                    >
                      Explore Hardware <FiArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
                    </p>
                  </div>
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center p-3 border transition-transform duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: isSelected ? activeTheme.colors.button : activeTheme.colors.bg,
                      borderColor: activeTheme.colors.border,
                    }}
                  >
                    <span className="text-2xl">📦</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. PRODUCT SHOWCASE GRID (RESPONSIVE COLUMNS BY LAYOUT) */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section id="product-showcase" className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 py-6 scroll-mt-24">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              className="text-lg sm:text-xl font-bold tracking-tight uppercase"
              style={{ color: activeTheme.colors.text }}
            >
              {selectedPillCategory && selectedPillCategory !== "all"
                ? selectedPillCategory
                : "Featured Hardware"}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: activeTheme.colors.subtext }}>
              {loadingCategory
                ? "Loading products for selected category..."
                : `Showing ${filteredProducts.length} verified products • ${activeLayout.productGridCols} Columns`}
            </p>
          </div>
          <Link
            href="/shop"
            className="text-xs font-bold hover:underline flex items-center gap-1"
            style={{ color: activeTheme.colors.text }}
          >
            <span>View All Products</span>
            <FiArrowRight className="text-xs" />
          </Link>
        </div>

        <div
          className={`grid gap-5 ${activeLayout.productGridCols === 4
              ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
              : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            }`}
        >
          {loadingCategory ? (
            <div className="col-span-full py-20 text-center flex flex-col items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mb-3" style={{ borderColor: activeTheme.colors.button, borderTopColor: "transparent" }} />
              <p className="text-xs font-medium" style={{ color: activeTheme.colors.subtext }}>
                Loading category products...
              </p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div
              className="col-span-full py-16 text-center border rounded-2xl p-8"
              style={{
                backgroundColor: activeTheme.colors.card,
                borderColor: activeTheme.colors.border,
                borderRadius: borderRadius || "16px",
              }}
            >
              <h3 className="text-base font-bold mb-1" style={{ color: activeTheme.colors.text }}>
                No products found
              </h3>
              <p className="text-xs max-w-sm mx-auto mb-4" style={{ color: activeTheme.colors.subtext }}>
                There are currently no products available in this category.
              </p>
              <button
                type="button"
                onClick={() => handleCategoryClick({ id: "all", name: "all" })}
                className="px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
                style={{
                  backgroundColor: activeTheme.colors.button,
                  color: activeTheme.colors.buttonText,
                  borderRadius: borderRadius || "10px",
                }}
              >
                View All Products
              </button>
            </div>
          ) : (
            filteredProducts.map((p) => {
              const rating = typeof p.rating === "number" && p.rating > 0 ? p.rating : null;
              const discount = p.discountPercent ? Number(p.discountPercent) : 0;
              const originalPrice = p.compareAtPrice
                ? Number(p.compareAtPrice)
                : discount > 0
                  ? Math.round(p.price * (1 + discount / 100))
                  : null;

              return (
                <div
                  key={p.id}
                  className="border p-5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-card group"
                  style={{
                    backgroundColor: activeTheme.colors.card,
                    borderColor: activeTheme.colors.border,
                    borderRadius: borderRadius || "16px",
                  }}
                >
                  <div>
                    {/* Top Row: Badge & Category */}
                    <div className="flex items-center justify-between mb-3">
                      {discount > 0 ? (
                        <span
                          className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: activeTheme.colors.badgeBg,
                            color: activeTheme.colors.badgeText,
                          }}
                        >
                          Save {discount}%
                        </span>
                      ) : <span />}
                      <span
                        className="text-[11px] font-semibold uppercase tracking-wider truncate max-w-[140px]"
                        style={{ color: activeTheme.colors.subtext }}
                      >
                        {p.category?.name || "Catalog"}
                      </span>
                    </div>

                    {/* Image Container */}
                    <Link
                      href={`/product/${p.slug}`}
                      className="h-48 rounded-xl flex items-center justify-center p-4 mb-4 overflow-hidden border block transition-transform group-hover:scale-[1.02]"
                      style={{
                        backgroundColor: activeTheme.colors.bg,
                        borderColor: activeTheme.colors.border,
                        borderRadius: borderRadius || "12px",
                      }}
                    >
                      <Image
                        src={resolveImageSrc(p.mainImage)}
                        alt={p.title || "Product image"}
                        width={180}
                        height={180}
                        className="max-h-full w-auto object-contain"
                      />
                    </Link>

                    {/* Rating & Manufacturer */}
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span
                        className="font-bold uppercase text-[10px] tracking-wider truncate max-w-[120px]"
                        style={{ color: activeTheme.colors.subtext }}
                      >
                        {p.manufacturer || ""}
                      </span>
                      {rating ? (
                        <div className="flex items-center gap-1 text-amber-500">
                          <FiStar className="fill-amber-500 text-xs" />
                          <span className="font-bold text-xs" style={{ color: activeTheme.colors.text }}>
                            {rating.toFixed(1)}
                          </span>
                        </div>
                      ) : null}
                    </div>

                    {/* Title */}
                    <Link
                      href={`/product/${p.slug}`}
                      className="text-sm font-bold line-clamp-2 hover:underline leading-snug"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {p.title}
                    </Link>
                  </div>

                  {/* Bottom Row: Price & Action */}
                  <div
                    className="mt-5 pt-4 border-t flex items-center justify-between gap-3"
                    style={{ borderColor: activeTheme.colors.border }}
                  >
                    <div>
                      {originalPrice && originalPrice > p.price ? (
                        <span
                          className="text-[10px] block line-through"
                          style={{ color: activeTheme.colors.subtext }}
                        >
                          {formatPrice(originalPrice)}
                        </span>
                      ) : null}
                      <span
                        className="text-lg font-black font-display"
                        style={{ color: activeTheme.colors.text }}
                      >
                        {formatPrice(p.price)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleAddToCart(p, e)}
                        className="px-3.5 py-2 text-xs font-bold rounded-xl shadow-xs transition-transform active:scale-95 flex items-center gap-1.5"
                        style={{
                          backgroundColor: activeTheme.colors.button,
                          color: activeTheme.colors.buttonText,
                          borderRadius: borderRadius || "8px",
                        }}
                        title="Add to Cart"
                      >
                        <FiShoppingCart className="text-xs" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            }))}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. INCENTIVES & ASSURANCE SECTION */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 py-10">
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-8 rounded-3xl border shadow-sm"
          style={{
            backgroundColor: activeTheme.colors.card,
            borderColor: activeTheme.colors.border,
            borderRadius: borderRadius || "20px",
          }}
        >
          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
              style={{
                backgroundColor: activeTheme.colors.bg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.text,
              }}
            >
              <FiTruck />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold" style={{ color: activeTheme.colors.text }}>
                Free Express Shipping
              </h4>
              <p className="text-xs mt-1" style={{ color: activeTheme.colors.subtext }}>
                Complimentary 2-day delivery on all orders exceeding ₹50.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
              style={{
                backgroundColor: activeTheme.colors.bg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.text,
              }}
            >
              <FiShield />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold" style={{ color: activeTheme.colors.text }}>
                2-Year Official Warranty
              </h4>
              <p className="text-xs mt-1" style={{ color: activeTheme.colors.subtext }}>
                100% manufacturer guaranteed hardware authenticity.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
              style={{
                backgroundColor: activeTheme.colors.bg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.text,
              }}
            >
              <FiRefreshCw />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold" style={{ color: activeTheme.colors.text }}>
                30-Day Hassle Returns
              </h4>
              <p className="text-xs mt-1" style={{ color: activeTheme.colors.subtext }}>
                Zero restocking fees with prepaid digital return labels.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 border"
              style={{
                backgroundColor: activeTheme.colors.bg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.text,
              }}
            >
              <FiHeadphones />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold" style={{ color: activeTheme.colors.text }}>
                24/7 Expert Support
              </h4>
              <p className="text-xs mt-1" style={{ color: activeTheme.colors.subtext }}>
                Direct access to hardware specialists via phone &amp; chat.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. NEWSLETTER / PROMO BANNER */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-12 pb-14">
        <div
          className="p-8 sm:p-12 rounded-3xl border text-center flex flex-col items-center justify-center shadow-sm"
          style={{
            backgroundColor: activeTheme.colors.card,
            borderColor: activeTheme.colors.border,
            borderRadius: borderRadius || "20px",
          }}
        >
          <span
            className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 shadow-xs"
            style={{
              backgroundColor: activeTheme.colors.badgeBg,
              color: activeTheme.colors.badgeText,
            }}
          >
            Stay Ahead
          </span>
          <h3
            className="text-2xl sm:text-3xl font-extrabold tracking-tight max-w-lg"
            style={{ color: activeTheme.colors.text }}
          >
            Subscribe to Private Hardware Drops
          </h3>
          <p
            className="text-xs sm:text-sm mt-2 max-w-md leading-relaxed"
            style={{ color: activeTheme.colors.subtext }}
          >
            Receive early notifications for limited flagship inventory and members-only pricing.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Subscribed to hardware drops! 📩");
            }}
            className="mt-6 flex flex-col sm:flex-row items-center gap-3 w-full max-w-md"
          >
            <input
              type="email"
              required
              placeholder="Enter your email..."
              className="w-full px-4 py-3 rounded-xl border text-xs sm:text-sm focus:outline-none transition-colors"
              style={{
                backgroundColor: activeTheme.colors.bg,
                borderColor: activeTheme.colors.border,
                color: activeTheme.colors.text,
              }}
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-transform active:scale-95 shadow-xs flex-shrink-0"
              style={{
                backgroundColor: activeTheme.colors.button,
                color: activeTheme.colors.buttonText,
                borderRadius: borderRadius || "12px",
              }}
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
