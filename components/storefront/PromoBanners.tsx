import React from "react";
import Link from "next/link";
import type { StoreBanner } from "@/lib/bannerApi";

/** Two of the store's banners shown side by side between product rows. */
export default function PromoBanners({ banners, storeSlug }: { banners: StoreBanner[]; storeSlug: string }) {
  if (banners.length === 0) return null;
  return (
    <section aria-label="Offers" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {banners.map((banner) => (
          <Link
            key={banner.id}
            href={banner.linkUrl || `/${storeSlug}`}
            className="relative block aspect-[8/3] overflow-hidden rounded-2xl group"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={banner.imageUrl}
              alt={banner.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* Ready-made artwork carries its own text */}
            {!banner.imageUrl.startsWith("/demo/banner-") && (
              <span className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white font-bold">
                {banner.title}
              </span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
