// *********************
// Role of the component: Dynamic Header component with Custom Header Styles
// Name of the component: Header.tsx
// Version: 7.0 – Dynamic Storefront Header Engine
// *********************

"use client";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import SearchInput from "./SearchInput";
import Link from "next/link";
import CartElement from "./CartElement";
import HeartElement from "./HeartElement";
import HeaderUserMenu from "./HeaderUserMenu";
import { signOut, useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { useWishlistStore } from "@/app/_zustand/wishlistStore";
import { useThemeStore, themePresetsList } from "@/app/_zustand/themeStore";
import apiClient from "@/lib/api";
import { useStore } from "@/context/StoreContext";
import { useLastStore } from "@/lib/useLastStore";
import { isReservedSlug, formatSlugToName } from "@/lib/storeUrl";
import { FiMenu, FiX, FiSearch, FiTruck, FiUser, FiArrowRight } from "react-icons/fi";

const Header = () => {
  const storeContext = useStore();
  const pathname = usePathname();

  // Extract store slug from pathname if present
  const pathSegments = (pathname || "").split("/").filter(Boolean);
  const pathSlug = pathSegments[0] && !isReservedSlug(pathSegments[0]) ? pathSegments[0] : null;

  const { storeSlug, storeName } = useLastStore(
    storeContext?.storeSlug || pathSlug,
    storeContext?.storeName || (pathSlug ? formatSlugToName(pathSlug) : null)
  );
  const homeHref = storeSlug ? `/${storeSlug}` : "/";

  const { data: session } = useSession();
  const { wishlist, setWishlist, wishQuantity } = useWishlistStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isFixed, setIsFixed] = useState(false);
  const [headerHeight, setHeaderHeight] = useState<number>(0);

  const headerRef = React.useRef<HTMLElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const isExcluded =
    pathname === "/" ||
    pathname?.startsWith("/preview") ||
    pathname?.includes("/invoice/") ||
    pathname?.startsWith("/admin") ||
    pathname?.endsWith("/login") ||
    pathname?.endsWith("/register") ||
    pathname?.endsWith("/forgot-password") ||
    pathname?.endsWith("/reset-password");

  // Measure and track header height for zero-CLS spacer
  useEffect(() => {
    if (isExcluded) return;

    const measureHeight = () => {
      if (headerRef.current && !mobileOpen) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };

    measureHeight();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof window !== "undefined" && "ResizeObserver" in window && headerRef.current) {
      resizeObserver = new ResizeObserver(measureHeight);
      resizeObserver.observe(headerRef.current);
    }

    return () => {
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [isExcluded, mobileOpen]);

  // High-performance scroll listener with hysteresis
  // Zero re-renders during continuous scroll; header remains fixed and visible when scrolling down OR up
  useEffect(() => {
    if (isExcluded) return;

    if (typeof window !== "undefined") {
      (window as any).__HEADER_MOUNTED = true;
    }

    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;

      if (scrollY <= 10) {
        // Returned to top: restore original static header
        setIsFixed((prev) => (prev ? false : prev));
      } else if (scrollY > 80) {
        // Scrolled down past 80px: keep fixed at top
        setIsFixed((prev) => (!prev ? true : prev));
      }
      // Hysteresis deadband: between 10px and 80px, state remains unchanged
    };

    // Initial check on mount
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isExcluded]);

  const handleLogout = () => {
    setTimeout(() => signOut(), 1000);
    toast.success("Logout successful!");
  };

  const getWishlistByUserId = async (id: string) => {
    try {
      const response = await apiClient.get(`/wishlist/${id}`, { cache: "no-store" });
      if (!response.ok) return;
      const wishlistData = await response.json();
      const productArray: { id: string; title: string; price: number; image: string; slug: string; stockAvailabillity: number }[] = [];
      if (Array.isArray(wishlistData)) {
        wishlistData.forEach((item: any) => {
          if (item?.product) {
            productArray.push({
              id: item.product.id,
              title: item.product.title,
              price: item.product.price,
              image: item.product.mainImage,
              slug: item.product.slug,
              stockAvailabillity: item.product.inStock,
            });
          }
        });
        setWishlist(productArray);
      }
    } catch (e) {
      // ignore
    }
  };

  const getUserByEmail = async () => {
    if (isExcluded) return;
    if (session?.user?.email) {
      try {
        const r = await apiClient.get(`/users/email/${session?.user?.email}`, { cache: "no-store" });
        if (r.ok) {
          const d = await r.json();
          if (d?.id) getWishlistByUserId(d.id);
        }
      } catch (e) {
        // ignore
      }
    }
  };

  // Fetch once per session email — not on every pathname change (that made nav feel laggy).
  useEffect(() => {
    if (isExcluded) return;
    getUserByEmail();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: avoid refetch on route clicks
  }, [session?.user?.email, isExcluded]);

  const { themeId, headerStyle: globalHeaderStyle, borderRadius } = useThemeStore();
  const headerStyle = storeContext?.theme?.headerStyle || globalHeaderStyle;
  const activeTheme =
    (storeContext?.theme?.colors ? { colors: storeContext.theme.colors } : null) ||
    themePresetsList.find((t) => t.id === (storeContext?.theme?.themeId || themeId)) ||
    themePresetsList[0];

  const categoriesToDisplay = React.useMemo(() => {
    if (storeContext?.navigation && storeContext.navigation.length > 0) {
      const menu = storeContext.navigation.filter(
        (item) => item.type !== "collection" && !(item.href || "").includes("/collections/")
      );
      return menu.map((item) => {
        let label = (item.label || "").trim();
        const isHome =
          item.type === "home" ||
          item.href === `/${storeSlug}` ||
          item.href === `/${storeSlug}/` ||
          (storeName && label.toLowerCase() === storeName.toLowerCase()) ||
          (storeSlug && label.toLowerCase() === storeSlug.toLowerCase());

        if (isHome) {
          label = "Home";
        } else if (label.includes("-") && !label.includes(" ") && label === label.toLowerCase()) {
          label = label
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
        }

        const cleanHref =
          item.href.startsWith("/") && storeSlug && !item.href.startsWith(`/${storeSlug}`)
            ? `/${storeSlug}${item.href}`
            : item.href;

        return {
          label,
          href: cleanHref,
        };
      });
    }

    if (!storeSlug) {
      return [{ label: "Home", href: "/" }];
    }

    return [{ label: "Home", href: `/${storeSlug}` }];
  }, [storeContext?.navigation, storeSlug, storeName]);

  if (isExcluded) return null;

  const headerPositionClasses = isFixed
    ? "fixed top-0 left-0 right-0 z-50 backdrop-blur-md shadow-md fixed-header-active"
    : "relative w-full z-40";

  return (
    <div
      ref={containerRef}
      className="w-full relative"
      style={{
        minHeight: isFixed && headerHeight > 0 ? `${headerHeight}px` : undefined,
      }}
    >
      <header
        ref={headerRef}
        className={`w-full border-b transition-colors duration-200 ${headerPositionClasses}`}
        style={{
          backgroundColor: activeTheme.colors.headerBg,
          borderColor: activeTheme.colors.border,
        }}
      >
      {/* ── STOREFRONT HEADERS (ACCORDING TO headerStyle) ── */}
      {(!headerStyle || headerStyle === "standard-modern") && (
        <>
          <div className="max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-8 lg:px-12 w-full">
                <div className="flex items-center justify-between gap-2 sm:gap-6 h-[72px] sm:h-20">
                  {/* Logo / Store Brand */}
                  <Link href={homeHref} className="min-w-0 flex items-center gap-2.5 sm:gap-3 group max-w-[260px] sm:max-w-xs">
                    {storeSlug && storeName ? (
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base font-display shadow-xs flex-shrink-0 transition-transform group-hover:scale-105"
                          style={{
                            backgroundColor: activeTheme.colors.button || "#171717",
                            color: activeTheme.colors.buttonText || "#FFFFFF",
                          }}
                        >
                          {storeName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span
                            className="text-base sm:text-lg font-black tracking-tight font-display leading-tight truncate"
                            style={{ color: activeTheme.colors.text }}
                            title={storeName}
                          >
                            {storeName}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-wider whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Verified Store
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span
                        className="text-xl font-black tracking-tight font-display whitespace-nowrap"
                        style={{ color: activeTheme.colors.text }}
                      >
                        Zoho <span style={{ color: activeTheme.colors.subtext }} className="font-medium">Ecommerce</span>
                      </span>
                    )}
                  </Link>

                  {/* Centered Search Bar */}
                  <div className="flex-1 max-w-xl mx-auto hidden md:block">
                    <SearchInput />
                  </div>

                  {/* Right Actions: Wishlist, Cart, Account & Mobile toggle */}
                  <div className="flex items-center gap-2 sm:gap-3 ml-auto flex-shrink-0" style={{ color: activeTheme.colors.text }}>
                    <HeartElement wishQuantity={wishQuantity} />
                    <CartElement />
                    <HeaderUserMenu />

                    {/* Mobile toggle */}
                    <button
                      className="lg:hidden p-2 rounded-lg hover:bg-[#F5F5F5] transition-colors"
                      onClick={() => setMobileOpen((v) => !v)}
                      aria-label="Toggle menu"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
                    </button>
                  </div>
                </div>

                {/* Mobile search bar */}
                <div className="md:hidden pb-3">
                  <SearchInput />
                </div>
              </div>

              {/* Category Nav Bar: Dedicated horizontal row with clean scrollable items */}
              <nav
                className="border-t"
                style={{
                  backgroundColor: activeTheme.colors.bg,
                  borderColor: activeTheme.colors.border,
                }}
              >
                <div className="max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-8 lg:px-12 w-full">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scrollbar-none py-2.5 max-w-full">
                    {categoriesToDisplay.map((cat) => {
                      const isActive = pathname === cat.href;
                      return (
                        <Link
                          key={cat.href}
                          href={cat.href}
                          className={`px-3.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap flex-shrink-0 transition-colors ${isActive
                              ? "bg-[#171717] text-white shadow-2xs"
                              : "text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]"
                            }`}
                          style={{
                            borderRadius: borderRadius || "6px",
                          }}
                        >
                          {cat.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </nav>
            </>
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* VARIANT B: SLEEK MINIMAL FLOATING HEADER */}
          {/* ───────────────────────────────────────────────────────────── */}
          {headerStyle === "minimal-floating" && (
            <div className="max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-8 lg:px-12 w-full py-3">
              <div
                className="flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-3 border shadow-xs transition-all"
                style={{
                  backgroundColor: activeTheme.colors.card,
                  borderColor: activeTheme.colors.border,
                  borderRadius: borderRadius || "16px",
                }}
              >
                {/* Brand Logo */}
                <Link href={homeHref} className="min-w-0 flex items-center gap-2 sm:gap-2.5 group">
                  {storeSlug && storeName ? (
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm font-display flex-shrink-0"
                        style={{
                          backgroundColor: activeTheme.colors.button || "#171717",
                          color: activeTheme.colors.buttonText || "#FFFFFF",
                        }}
                      >
                        {storeName.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span
                          className="text-[13px] sm:text-lg font-black tracking-tight font-display leading-tight line-clamp-2 sm:line-clamp-1 break-words"
                          style={{ color: activeTheme.colors.text }}
                          title={storeName}
                        >
                          {storeName}
                        </span>
                        <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-1 uppercase tracking-wider">
                          Verified Store
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span
                      className="text-lg font-black tracking-tight font-display"
                      style={{ color: activeTheme.colors.text }}
                    >
                      Zoho <span style={{ color: activeTheme.colors.subtext }} className="font-medium">Studio</span>
                    </span>
                  )}
                </Link>

                {/* Inline Categories */}
                <nav className="hidden xl:flex items-center gap-1 flex-shrink-0">
                  {categoriesToDisplay.slice(0, 5).map((cat) => {
                    const isActive = pathname === cat.href;
                    return (
                      <Link
                        key={cat.href}
                        href={cat.href}
                        className="px-3 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor: isActive ? activeTheme.colors.button : "transparent",
                          color: isActive ? activeTheme.colors.buttonText : activeTheme.colors.subtext,
                        }}
                      >
                        {cat.label}
                      </Link>
                    );
                  })}
                </nav>

                {/* Compact Search Bar */}
                <div className="hidden md:block flex-1 min-w-0 max-w-xs mx-2 lg:mx-4">
                  <SearchInput />
                </div>

                {/* Action Icons: Wishlist, Cart & Account */}
                <div className="flex items-center gap-0.5 sm:gap-3 flex-shrink-0 ml-auto" style={{ color: activeTheme.colors.text }}>
                  <HeartElement wishQuantity={wishQuantity} />
                  <CartElement />
                  <HeaderUserMenu />

                  <button
                    className="xl:hidden p-1.5 rounded-lg text-xl"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-label="Toggle menu"
                    style={{ color: activeTheme.colors.text }}
                  >
                    {mobileOpen ? <FiX /> : <FiMenu />}
                  </button>
                </div>
              </div>

              {/* Search gets its own row on phones */}
              <div className="md:hidden pt-2">
                <SearchInput />
              </div>
            </div>
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* VARIANT C: CENTERED LUXURY BOUTIQUE HEADER */}
          {/* ───────────────────────────────────────────────────────────── */}
          {headerStyle === "centered-luxury" && (
            <>
              <div className="max-w-[1680px] 2xl:max-w-[1760px] mx-auto px-4 sm:px-8 lg:px-12 w-full py-4">
                <div className="flex items-center justify-between gap-4">
                  {/* Left: Quick Catalog Links */}
                  <nav className="hidden lg:flex items-center gap-4 text-xs font-semibold">
                    {categoriesToDisplay.slice(0, 3).map((c) => (
                      <Link key={c.href} href={c.href} className="hover:opacity-75 transition-opacity" style={{ color: activeTheme.colors.text }}>
                        {c.label}
                      </Link>
                    ))}
                    <Link href={homeHref} className="hover:opacity-75 transition-opacity" style={{ color: activeTheme.colors.subtext }}>
                      Catalog →
                    </Link>
                  </nav>

                  {/* Center: Luxury Typography Brand */}
                  <Link href={homeHref} className="text-center group">
                    <span
                      className="text-2xl font-black uppercase tracking-widest font-display block"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {storeName ? storeName.toUpperCase() : "ZOHO ECOMMERCE"}
                    </span>
                    <span
                      className="text-[9px] uppercase tracking-widest font-semibold block mt-0.5"
                      style={{ color: activeTheme.colors.subtext }}
                    >
                      {storeSlug ? `${storeSlug} • Official Storefront` : "Precision Hardware • Flagship 2026"}
                    </span>
                  </Link>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 sm:gap-3" style={{ color: activeTheme.colors.text }}>
                    <div className="hidden sm:block w-44">
                      <SearchInput />
                    </div>
                    <HeartElement wishQuantity={wishQuantity} />
                    <CartElement />
                    <HeaderUserMenu />

                    <button
                      className="lg:hidden p-2 rounded-lg"
                      onClick={() => setMobileOpen((v) => !v)}
                      aria-label="Toggle menu"
                      style={{ color: activeTheme.colors.text }}
                    >
                      {mobileOpen ? <FiX className="text-xl" /> : <FiMenu className="text-xl" />}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ── Mobile Menu Dropdown (All Variants) ── */}
          {mobileOpen && (
            <div
              className={`${headerStyle === "minimal-floating" ? "xl:hidden" : "lg:hidden"} border-t shadow-dropdown animate-fade-in max-h-[calc(100vh-80px)] overflow-y-auto`}
              style={{
                backgroundColor: activeTheme.colors.card,
                borderColor: activeTheme.colors.border,
              }}
            >
              <div className="max-w-screen-2xl mx-auto px-6 py-4">
                <ul className="flex flex-col gap-1">
                  {categoriesToDisplay.map((cat) => (
                    <li key={cat.href}>
                      <Link
                        href={cat.href}
                        className="block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
                        style={{ color: activeTheme.colors.text }}
                        onClick={() => setMobileOpen(false)}
                      >
                        {cat.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t mt-3" style={{ borderColor: activeTheme.colors.border }}>
                  <HeaderUserMenu isMobile onItemClick={() => setMobileOpen(false)} />
                </div>
              </div>
            </div>
          )}
        </header>
      </div>
    );
  };

  export default Header;
