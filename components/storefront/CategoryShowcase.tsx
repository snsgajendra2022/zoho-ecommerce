import React from "react";
import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import type { CategoryStyle } from "@/lib/themeApi";
import type { StoreCategory } from "@/lib/storefrontApi";
import { buildCategoryUrl } from "@/lib/storeUrl";

interface CategoryShowcaseProps {
  categories: StoreCategory[];
  storeSlug: string;
  variant: CategoryStyle;
  /** Photo per category name, taken from that category's products */
  images?: Record<string, string>;
}

const tints = [
  "from-rose-100 to-rose-200",
  "from-amber-100 to-amber-200",
  "from-sky-100 to-sky-200",
  "from-violet-100 to-violet-200",
  "from-emerald-100 to-emerald-200",
];

const surface =
  "bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--btn-primary)] transition-all shadow-2xs";
const initialBox =
  "flex items-center justify-center flex-shrink-0 bg-[var(--bg-primary)] border border-[var(--border-color)] font-black text-[var(--text-primary)]";
const radius = { borderRadius: "var(--radius-card)" };

/** Store categories in the seller's chosen style; each one opens its category page. */
export default function CategoryShowcase({ categories, storeSlug, variant, images = {} }: CategoryShowcaseProps) {
  if (categories.length === 0) return null;

  const items = categories.map((cat) => {
    const slug = cat.slug || cat.name.toLowerCase().replace(/\s+/g, "-");
    return {
      key: slug,
      name: cat.name,
      initial: cat.name.charAt(0).toUpperCase(),
      href: buildCategoryUrl(storeSlug, slug),
    };
  });

  return (
    <section aria-label="Shop by category" className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 w-full">
      <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] mb-4">Shop by Category</h2>

      {variant === "circle" && (
        <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-2 scrollbar-hide">
          {items.map((item) => (
            <Link key={item.key} href={item.href} className="flex flex-col items-center flex-shrink-0 w-24 group">
              <span className={`${initialBox} ${surface} w-20 h-20 rounded-full text-2xl group-hover:scale-105`}>
                {item.initial}
              </span>
              <span className="text-xs font-bold mt-2 capitalize text-center text-[var(--text-secondary)] line-clamp-2">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      )}

      {variant === "bento" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {items.map((item) => (
            <Link key={item.key} href={item.href} style={radius} className={`${surface} p-4 flex flex-col gap-3 hover:-translate-y-1`}>
              <span className={`${initialBox} w-12 h-12 rounded-xl text-lg`}>{item.initial}</span>
              <span className="text-xs sm:text-sm font-bold capitalize truncate text-[var(--text-primary)]">{item.name}</span>
            </Link>
          ))}
        </div>
      )}

      {variant === "pill-scroll" && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
          {items.map((item, idx) => (
            <Link key={item.key} href={item.href} className="group text-center">
              <span
                style={radius}
                className={`flex items-center justify-center aspect-[4/5] overflow-hidden bg-gradient-to-br ${tints[idx % tints.length]}`}
              >
                {images[item.name] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={images[item.name]} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                ) : (
                  <span className="text-6xl font-black text-black/40 transition-transform group-hover:scale-110">{item.initial}</span>
                )}
              </span>
              <span className="block mt-2.5 text-sm font-bold capitalize text-[var(--text-primary)]">{item.name}</span>
            </Link>
          ))}
        </div>
      )}

      {variant === "card-grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link key={item.key} href={item.href} style={radius} className={`${surface} group p-6 flex items-center justify-between gap-4`}>
              <span className="min-w-0">
                <span className="block text-base font-extrabold capitalize truncate text-[var(--text-primary)]">{item.name}</span>
                <span className="flex items-center gap-1 mt-2 text-xs font-medium text-[var(--text-secondary)]">
                  Explore <FiArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
                </span>
              </span>
              <span className={`${initialBox} w-16 h-16 rounded-xl text-2xl`}>{item.initial}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
