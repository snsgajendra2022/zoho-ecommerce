"use client";

import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";
import { useLastStore } from "@/lib/useLastStore";
import { useThemeStore, themePresetsList } from "@/app/_zustand/themeStore";
import { useStore } from "@/context/StoreContext";
import { buildCategoryUrl, isReservedSlug, formatSlugToName } from "@/lib/storeUrl";

type FooterLink = { name: string; href: string };

/** Footer built only from the store's own data: name, categories and shopper pages. */
const Footer = () => {
  const storeContext = useStore();
  const pathname = usePathname();
  const pathSegments = (pathname || "").split("/").filter(Boolean);
  const pathSlug = pathSegments[0] && !isReservedSlug(pathSegments[0]) ? pathSegments[0] : null;

  const current = useLastStore(
    storeContext?.storeSlug || pathSlug,
    storeContext?.storeName || (pathSlug ? formatSlugToName(pathSlug) : null)
  );
  const storeSlug = current.storeSlug;
  const storeName = current.storeName || "Zoho Ecommerce";
  const homeHref = storeSlug ? `/${storeSlug}` : "/";

  const { themeId, footerStyle: globalFooterStyle } = useThemeStore();
  const footerStyle = storeContext?.theme?.footerStyle || globalFooterStyle;
  const activeTheme =
    (storeContext?.theme?.colors ? { colors: storeContext.theme.colors } : null) ||
    themePresetsList.find((t) => t.id === (storeContext?.theme?.themeId || themeId)) ||
    themePresetsList[0];

  if (
    pathname === "/" ||
    pathname?.startsWith("/preview") || pathname?.includes("/invoice/") ||
    pathname?.startsWith("/admin") ||
    pathname?.endsWith("/login") ||
    pathname?.endsWith("/register") ||
    pathname?.endsWith("/forgot-password") ||
    pathname?.endsWith("/reset-password")
  ) {
    return null;
  }

  const categories: FooterLink[] = storeSlug
    ? (storeContext?.categories || []).slice(0, 6).map((c: any) => ({
        name: c.name || c.categoryName,
        href: buildCategoryUrl(storeSlug, c.slug || String(c.name || "").toLowerCase().replace(/\s+/g, "-")),
      }))
    : [];
  const account: FooterLink[] = [
    { name: "My Cart", href: storeSlug ? `/${storeSlug}/cart` : "/cart" },
    { name: "My Wishlist", href: "/wishlist" },
    { name: "My Orders", href: "/orders" },
  ];
  const quickLinks: FooterLink[] = [{ name: "Home", href: homeHref }, ...categories.slice(0, 4), ...account];
  const columns = [
    { title: "Categories", links: categories },
    { title: "My Account", links: account },
  ].filter((column) => column.links.length > 0);

  const dark = !footerStyle || footerStyle === "multi-column-detailed";
  const heading = { color: dark ? "#FFFFFF" : activeTheme.colors.text };
  const muted = { color: dark ? "#BBBBBB" : activeTheme.colors.subtext };
  const border = { borderColor: dark ? "#333333" : activeTheme.colors.border };
  const copyright = `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`;

  const inlineLinks = (links: FooterLink[]) => (
    <ul className="flex flex-wrap items-center justify-center gap-6 text-xs font-semibold" style={heading}>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className="hover:underline capitalize">{link.name}</Link>
        </li>
      ))}
    </ul>
  );

  return (
    <footer
      className="border-t transition-colors duration-200"
      style={{ backgroundColor: dark ? "#171717" : activeTheme.colors.headerBg, ...border, ...muted }}
      aria-labelledby="footer-heading"
    >
      <h2 id="footer-heading" className="sr-only">Footer</h2>

      {(!footerStyle || footerStyle === "multi-column-detailed") && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full pt-14 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-8">
            <div className="lg:col-span-3 space-y-3">
              <Link href={homeHref} className="inline-block">
                <span className="text-2xl font-black tracking-tight font-display" style={heading}>{storeName}</span>
              </Link>
              <p className="text-xs leading-relaxed max-w-sm" style={muted}>Shop online at {storeName}.</p>
            </div>
            <div className="lg:col-span-2 grid grid-cols-2 gap-6">
              {columns.map((column) => (
                <div key={column.title}>
                  <h3 className="font-bold text-xs uppercase tracking-wider mb-3 font-display" style={heading}>
                    {column.title}
                  </h3>
                  <ul className="space-y-2">
                    {column.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="text-xs capitalize hover:underline" style={muted}>
                          {link.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-12 pt-6 border-t text-[11px]" style={{ ...border, ...muted }}>{copyright}</p>
        </div>
      )}

      {footerStyle === "minimal-clean" && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b" style={border}>
            <Link href={homeHref}>
              <span className="text-xl font-black uppercase tracking-wider font-display" style={heading}>{storeName}</span>
            </Link>
            {inlineLinks(quickLinks)}
          </div>
          <p className="pt-6 text-[11px]" style={muted}>{copyright}</p>
        </div>
      )}

      {footerStyle === "centered-newsletter" && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 w-full py-14">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display" style={heading}>{storeName}</h3>
            <p className="text-xs sm:text-sm mt-3" style={muted}>Shop online at {storeName}.</p>
          </div>
          <div className="pt-8 border-t flex flex-col items-center gap-4 text-center" style={border}>
            {inlineLinks(quickLinks)}
            <p className="text-[11px] pt-2" style={muted}>{copyright}</p>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
