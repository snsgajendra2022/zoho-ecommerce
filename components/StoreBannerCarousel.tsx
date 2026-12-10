"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiArrowRight, FiShoppingBag, FiCheckCircle } from "react-icons/fi";

export interface StoreBannerItem {
  id?: string | number;
  bannerId?: string;
  imageUrl?: string;
  image?: string;
  bannerUrl?: string;
  src?: string;
  title?: string;
  heading?: string;
  name?: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  ctaText?: string;
  buttonLink?: string;
  linkUrl?: string;
  link?: string;
  href?: string;
  tag?: string;
  active?: boolean;
  isActive?: boolean;
  sequence?: number;
  sortOrder?: number;
}

interface StoreBannerCarouselProps {
  banners?: StoreBannerItem[];
  storeSlug?: string;
  storeName?: string;
  variant?: "full" | "split" | "compact";
}

const HEIGHTS = {
  full: "h-[280px] sm:h-[380px] lg:h-[440px]",
  split: "h-[280px] sm:h-[380px] lg:h-[440px]",
  compact: "h-[170px] sm:h-[200px] lg:h-[230px]",
};

export function resolveBannerImage(banner: StoreBannerItem): string {
  const candidate = banner.imageUrl || banner.image || banner.bannerUrl || banner.src;
  if (!candidate || typeof candidate !== "string") {
    return "";
  }
  const trimmed = candidate.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }
  return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

export default function StoreBannerCarousel({
  banners: initialBanners = [],
  storeSlug = "",
  storeName = "Store",
  variant = "full",
}: StoreBannerCarouselProps) {
  const isSplit = variant === "split";
  const isCompact = variant === "compact";
  const [banners, setBanners] = useState<StoreBannerItem[]>(initialBanners);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync state whenever initialBanners changes
  useEffect(() => {
    if (initialBanners && initialBanners.length > 0) {
      setBanners(initialBanners);
    }
  }, [initialBanners]);

  // Direct client-side GET Store Banners API call: /storefront/{storeSlug}/banners
  useEffect(() => {
    if (storeSlug && (!initialBanners || initialBanners.length === 0)) {
      let isCancelled = false;
      setIsLoading(true);
      fetch(`/rest/storefront/${encodeURIComponent(storeSlug)}/banners`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((data) => {
          if (isCancelled) return;
          const raw =
            data?.data?.banners ||
            data?.banners ||
            (Array.isArray(data?.data) ? data.data : []);
          if (Array.isArray(raw)) {
            setBanners(raw);
          }
        })
        .finally(() => {
          if (!isCancelled) setIsLoading(false);
        });

      return () => {
        isCancelled = true;
      };
    }
  }, [storeSlug, initialBanners]);

  // Only display active banners from API (never invent fake dummy promos)
  const slides: StoreBannerItem[] = Array.isArray(banners)
    ? banners.filter((b) => b.active !== false && b.isActive !== false)
    : [];


  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [imageErrorMap, setImageErrorMap] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  const total = slides.length;

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Autoplay only if multiple banners exist; pause when hovered
  useEffect(() => {
    if (total <= 1 || isHovered) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [total, isHovered, nextSlide]);

  // Reset current index if list length changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [total]);

  // Touch swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    if (total <= 1) return;
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || total <= 1) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextSlide();
      } else {
        prevSlide();
      }
    }
    touchStartX.current = null;
  };

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2 w-full">
        <div className={`w-full ${HEIGHTS[variant]} rounded-2xl bg-[var(--border-color)] animate-pulse`} />
      </div>
    );
  }

  // Requirement 9: If no banners are returned, hide the banner section instead of displaying dummy content
  if (total === 0) {
    return null;
  }

  const currentSlide = slides[currentIndex] || slides[0];
  const slideKey = currentSlide.bannerId || String(currentSlide.id || currentIndex);
  const imgSrc = resolveBannerImage(currentSlide);
  const hasImageFailed = !imgSrc || Boolean(imageErrorMap[slideKey]);

  const slideTitle = currentSlide.title || currentSlide.name || currentSlide.heading || `Welcome to ${storeName}`;
  const slideSubtitle = currentSlide.subtitle || currentSlide.description || "";
  const slideTag = currentSlide.tag || `${storeName} • Official Store`;
  const slideBtnText = currentSlide.buttonText || currentSlide.ctaText || "Shop Collection";
  const rawLink = currentSlide.linkUrl || currentSlide.buttonLink || currentSlide.href || currentSlide.link;
  const slideLink = rawLink && rawLink.trim() ? rawLink.trim() : (storeSlug ? `/${storeSlug}` : "/shop");
  // These images already contain their own heading and button
  const isArtwork = imgSrc.startsWith("/demo/banner-");
  // Keep wide screens at one height so the page does not jump between slides
  const hasArtwork = banners.some((b) => resolveBannerImage(b).startsWith("/demo/banner-"));

  return (
    <section
      className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2 w-full"
      aria-label={`${storeName} Highlights`}
    >
      <div
        className={`relative w-full ${isArtwork ? "aspect-[8/3]" : hasArtwork ? "h-[280px] sm:h-auto sm:aspect-[8/3]" : HEIGHTS[variant]} rounded-2xl overflow-hidden shadow-xs select-none group ${
          isSplit ? "bg-[#171717] md:bg-[var(--bg-surface)] md:border md:border-[var(--border-color)]" : "bg-[#171717]"
        }`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* ── Slide Background Image ── */}
        <div className={`absolute inset-0 overflow-hidden ${isSplit ? "md:left-1/2" : ""}`}>
          {!hasImageFailed ? (
            <Image
              key={imgSrc}
              src={imgSrc}
              alt={slideTitle}
              fill
              priority={currentIndex === 0}
              unoptimized={imgSrc.startsWith("http")}
              onError={() => setImageErrorMap((prev) => ({ ...prev, [slideKey]: true }))}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#171717] via-[#262626] to-[#0a0a0a] flex items-center justify-center">
              <span className="text-white/10 text-9xl font-black font-display select-none">
                {storeName.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          {!isArtwork && (
            <>
              {/* Multi-layered gradient overlay for sharp typography contrast */}
              <div className={`absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-transparent ${isSplit ? "md:hidden" : ""}`} />
              <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 ${isSplit ? "md:hidden" : ""}`} />
            </>
          )}
        </div>

        {/* ── Slide Content Overlay ── */}
        {isArtwork ? (
          <Link href={slideLink} aria-label={slideTitle} className="absolute inset-0 z-10" />
        ) : (
          <div
            className={`relative h-full flex flex-col justify-center px-6 sm:px-12 lg:px-16 text-white z-10 ${
              isSplit ? "max-w-2xl md:max-w-none md:w-1/2 md:text-[var(--text-primary)]" : "max-w-2xl"
            }`}
          >
            {/* Tag Pill */}
            {slideTag && !isCompact && (
              <div className={`inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-white/15 backdrop-blur-md border border-white/20 mb-3 sm:mb-4 shadow-sm animate-fade-in ${
                isSplit ? "md:bg-[var(--hover-bg)] md:border-[var(--border-color)]" : ""
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{slideTag}</span>
              </div>
            )}

            {/* Heading */}
            <h2
              className={`font-black tracking-tight font-display leading-[1.1] mb-2 sm:mb-3 drop-shadow-sm ${
                isCompact ? "text-xl sm:text-2xl lg:text-3xl line-clamp-2" : "text-2xl sm:text-4xl lg:text-5xl"
              }`}
            >
              {slideTitle}
            </h2>

            {/* Subtitle */}
            {slideSubtitle && !isCompact && (
              <p
                className={`text-xs sm:text-sm lg:text-base text-[#E5E5E5] line-clamp-2 sm:line-clamp-3 mb-5 sm:mb-6 leading-relaxed max-w-lg ${
                  isSplit ? "md:text-[var(--text-secondary)]" : ""
                }`}
              >
                {slideSubtitle}
              </p>
            )}

            {/* Action CTA Button */}
            <div className="flex items-center gap-3">
              <Link
                href={slideLink}
                className={`inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white text-[#171717] hover:bg-[#F5F5F5] text-xs sm:text-sm font-bold shadow-lg transition-all transform active:scale-95 group/btn ${
                  isSplit ? "md:bg-[var(--btn-primary)] md:text-[var(--btn-primary-text)] md:hover:bg-[var(--btn-primary-hover)]" : ""
                }`}
              >
                <FiShoppingBag className="text-sm" />
                <span>{slideBtnText}</span>
                <FiArrowRight className="text-xs transition-transform group-hover/btn:translate-x-1" />
              </Link>
            </div>
          </div>
        )}

        {/* ── Navigation Arrows (Only rendered if multiple banners exist) ── */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 z-20 cursor-pointer shadow-md hover:scale-105 active:scale-95"
            >
              <FiChevronLeft className="text-lg sm:text-xl" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/30 hover:bg-black/60 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all opacity-80 sm:opacity-0 group-hover:opacity-100 z-20 cursor-pointer shadow-md hover:scale-105 active:scale-95"
            >
              <FiChevronRight className="text-lg sm:text-xl" />
            </button>
          </>
        )}

        {/* ── Slide Indicator Dots (Only rendered if multiple banners exist) ── */}
        {total > 1 && (
          <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20">
            {slides.map((_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  currentIndex === idx
                    ? "w-7 h-2 bg-white shadow-sm"
                    : "w-2 h-2 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
