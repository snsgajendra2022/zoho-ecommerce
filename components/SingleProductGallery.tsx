"use client";

import React, { useState } from "react";
import Image from "next/image";
import { sanitize } from "@/lib/sanitize";
import { FiPackage } from "react-icons/fi";

interface ImageItem {
  imageID: string;
  productID: string;
  image: string;
}

interface SingleProductGalleryProps {
  mainImage: string;
  images: ImageItem[];
  title: string;
}

const SingleProductGallery = ({ mainImage, images, title }: SingleProductGalleryProps) => {
  const [activeImage, setActiveImage] = useState<string>(mainImage || "");

  const allImages = [
    { imageID: "main-0", image: mainImage },
    ...(images || [])
  ].filter((item, index, self) => 
    item.image && 
    !item.image.includes("product_placeholder.jpg") &&
    self.findIndex(t => t.image === item.image) === index
  );

  const isPlaceholder =
    !activeImage ||
    activeImage === "/product_placeholder.jpg" ||
    activeImage.includes("product_placeholder.jpg");

  const getCleanSrc = (img: string) => {
    if (!img) return "";
    return img.startsWith("/") || img.startsWith("http") ? img : `/${img}`;
  };

  return (
    <div className="flex flex-col gap-3">
      {/* ── Main Showcase Image ── */}
      <div className="relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center aspect-square p-6 group">
        {!isPlaceholder ? (
          <Image
            src={getCleanSrc(activeImage)}
            width={600}
            height={600}
            alt={sanitize(title) || "Product showcase"}
            className="object-contain w-full h-full max-h-[420px] group-hover:scale-103 transition-transform duration-300 ease-out"
            priority
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center select-none bg-[var(--bg-primary)] rounded-xl">
            <div className="w-20 h-20 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-color)] shadow-xs flex items-center justify-center text-[var(--text-secondary)] mb-3">
              <FiPackage className="w-10 h-10 text-[var(--text-secondary)]" />
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">Product image coming soon</p>
            <span className="text-xs text-[var(--text-secondary)] mt-1">Direct from official merchant inventory</span>
          </div>
        )}
      </div>

      {/* ── Thumbnail Row ── */}
      {allImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
          {allImages.map((imgItem, idx) => {
            const isSelected = activeImage === imgItem.image;
            return (
              <button
                key={imgItem.imageID || idx}
                type="button"
                onClick={() => setActiveImage(imgItem.image)}
                className={`relative flex-shrink-0 w-16 h-16 rounded-lg bg-[var(--bg-surface)] border p-1.5 overflow-hidden transition-all duration-150 ${
                  isSelected
                    ? "border-[var(--btn-primary)] ring-1 ring-[var(--btn-primary)]"
                    : "border-[var(--border-color)] hover:border-[var(--border-input)] opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={getCleanSrc(imgItem.image)}
                  width={64}
                  height={64}
                  alt={`Thumbnail ${idx + 1}`}
                  className="object-contain w-full h-full"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SingleProductGallery;
