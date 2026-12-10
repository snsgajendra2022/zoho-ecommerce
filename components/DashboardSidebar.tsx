// *********************
// Role of the component: Premium categorized modular sidebar for admin dashboard
// Name of the component: DashboardSidebar.tsx
// Version: 14.0 – Perfectly aligned with top Header, zero scrollbar, ultra-smooth fluid transitions
// *********************

"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MdDashboard, MdCategory, MdPalette } from "react-icons/md";
import {
  FaBox,
  FaPlus,
  FaRegUser,
  FaBagShopping,
  FaStore,
} from "react-icons/fa6";
import {
  FiUploadCloud,
  FiSliders,
  FiLayout,
  FiCompass,
  FiGlobe,
  FiGrid,
  FiType,
  FiMonitor,
  FiLogOut,
  FiLayers,
  FiImage,
  FiMessageSquare,
} from "react-icons/fi";
import { signOut } from "next-auth/react";
import { sellerLogout, getSellerUser, getSellerUserLoginId, getSellerStoreName, getSellerSlug } from "@/lib/api";
import toast from "react-hot-toast";
import { FEATURES } from "@/lib/features";

interface NavLinkItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface NavSection {
  title: string;
  items: NavLinkItem[];
}

const navSections: NavSection[] = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: MdDashboard, exact: true },
      { href: "/admin/orders", label: "Orders", icon: FaBagShopping },
      { href: "/admin/assistant", label: "AI Assistant", icon: FiMessageSquare, exact: true },
    ],
  },
  {
    title: "Zoho Commerce",
    items: [
      { href: "/admin/zoho", label: "Connect Commerce", icon: FiGlobe, exact: true },
    ],
  },
  {
    title: "Categories",
    items: [
      { href: "/admin/categories", label: "All Categories", icon: MdCategory, exact: true },
    ],
  },
  {
    title: "Products",
    items: [
      { href: "/admin/products", label: "All Products", icon: FaBox, exact: true },
      ...(FEATURES.bulkUpload ? [{ href: "/admin/bulk-upload", label: "Bulk Upload", icon: FiUploadCloud }] : []),
    ],
  },
  {
    title: "Collections",
    items: [
      { href: "/admin/collections", label: "All Collections", icon: FiLayers, exact: true },
      { href: "/admin/collections/new", label: "Add Collection", icon: FaPlus },
    ],
  },
  {
    title: "Banners",
    items: [
      { href: "/admin/banners", label: "Store Banners", icon: FiImage, exact: true },
    ],
  },
  {
    title: "Store Theme",
    items: [
      { href: "/admin/theme", label: "Theme Overview", icon: MdPalette, exact: true },
      { href: "/admin/theme/colors", label: "Color Palette", icon: FiSliders },
      { href: "/admin/theme/layout", label: "Storefront Layout", icon: FiLayout },
      { href: "/admin/theme/header", label: "Header Style", icon: FiCompass },
      { href: "/admin/theme/footer", label: "Footer Style", icon: FiGlobe },
      { href: "/admin/theme/categories", label: "Category Showcase", icon: FiGrid },
      { href: "/admin/theme/typography", label: "Typography & Radius", icon: FiType },
      { href: "/admin/theme/preview", label: "Live Preview", icon: FiMonitor },
    ],
  },
  {
    title: "Management",
    items: [
      { href: "/admin/profile", label: "Seller Settings", icon: FiSliders },
      ...(FEATURES.users ? [{ href: "/admin/users", label: "Users", icon: FaRegUser }] : []),
      ...(FEATURES.merchants ? [{ href: "/admin/merchant", label: "Merchants", icon: FaStore }] : []),
    ],
  },
];

const DashboardSidebar = () => {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchExpanded, setIsTouchExpanded] = useState(false);
  const [sellerName, setSellerName] = useState("Seller Admin");
  const [sellerId, setSellerId] = useState("Seller Portal");

  useEffect(() => {
    const updateSeller = () => {
      const user = getSellerUser();
      const loginId = getSellerUserLoginId();
      const storeName = getSellerStoreName();
      const slug = getSellerSlug();

      if (storeName) {
        setSellerName(storeName);
      } else if (user?.storeName) {
        setSellerName(user.storeName);
      } else if (user?.name || user?.firstName) {
        setSellerName(user.name || `${user.firstName || ""} ${user.lastName || ""}`.trim());
      } else if (loginId) {
        setSellerName(loginId);
      }

      if (slug) {
        setSellerId(`/${slug}`);
      } else if (loginId) {
        setSellerId(loginId);
      } else if (user?.email) {
        setSellerId(user.email);
      }
    };

    updateSeller();
    window.addEventListener("seller-auth:change", updateSeller);
    return () => window.removeEventListener("seller-auth:change", updateSeller);
  }, []);

  // Close touch/hover expansion on route changes
  useEffect(() => {
    setIsTouchExpanded(false);
    setIsHovered(false);
  }, [pathname]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsTouchExpanded(false);
        setIsHovered(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const isExpandedOnMobile = isHovered || isTouchExpanded;

  const isLinkActive = (item: NavLinkItem) => {
    if (item.exact) {
      return pathname === item.href;
    }
    return pathname === item.href || (pathname ? pathname.startsWith(item.href + "/") : false);
  };

  const handleLinkClick = (e: React.MouseEvent) => {
    // On tablet/mobile views, first tap expands sidebar so user sees module info
    if (typeof window !== "undefined" && window.innerWidth < 1280 && !isExpandedOnMobile) {
      e.preventDefault();
      setIsTouchExpanded(true);
      return;
    }
    setIsTouchExpanded(false);
    setIsHovered(false);
  };

  return (
    <>
      {/* ── UNDERLYING SPACER IN DOCUMENT FLOW ── */}
      {/* Matches exactly 64px rail on mobile/tablet and 288px (w-72) on desktop */}
      <div className="w-16 xl:w-72 flex-shrink-0" aria-hidden="true" />

      {/* ── TOUCH BACKDROP OVERLAY (< 1280px) ── */}
      {isTouchExpanded && (
        <div
          className="fixed inset-0 top-0 bg-black/40 backdrop-blur-2xs z-30 xl:hidden transition-opacity duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]"
          onClick={() => {
            setIsTouchExpanded(false);
            setIsHovered(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* ── RESPONSIVE FIXED SIDEBAR (PERMANENTLY PINNED AT top-0 left-0) ── */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsTouchExpanded(false);
        }}
        className={`fixed top-0 left-0 bottom-0 h-screen z-40 bg-[#111B3C] border-r border-[#1E2B58] flex flex-col justify-between transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] will-change-[width,box-shadow] overflow-x-hidden overflow-y-auto scroll-smooth no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden ${
          isExpandedOnMobile ? "w-72 shadow-2xl" : "w-16 shadow-none"
        } xl:w-72 xl:shadow-none flex-shrink-0`}
        aria-label="Admin Navigation"
      >
        {/* Navigation Content Area */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Brand Header */}
          <div className="h-16 flex items-center px-3.5 border-b border-white/10 flex-shrink-0 bg-[#111B3C]">
            <Link
              href="/admin"
              className="flex items-center gap-3 w-full group overflow-hidden"
              title="Zoho Multi-Commerce Admin"
            >
              <div className="w-9 h-9 rounded-xl bg-[#FF6B35] text-white flex items-center justify-center font-black text-sm flex-shrink-0 shadow-xs border border-[#FF6B35] group-hover:bg-[#E85A26] transition-colors">
                Z
              </div>
              <div
                className={`flex flex-col min-w-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                  isExpandedOnMobile
                    ? "opacity-100 max-w-[200px] translate-x-0"
                    : "opacity-0 max-w-0 -translate-x-1.5 xl:opacity-100 xl:max-w-[200px] xl:translate-x-0"
                }`}
              >
                <span className="text-xs font-black tracking-tight text-white truncate leading-tight whitespace-nowrap">
                  Zoho Multi-Commerce
                </span>
                <span className="text-[9px] font-bold text-[#FF6B35] uppercase tracking-wider whitespace-nowrap">
                  Seller Portal
                </span>
              </div>
            </Link>
          </div>

          {/* Modular Navigation List with hidden scrollbars */}
          <nav className="flex-1 p-2 xl:p-3 space-y-3.5 xl:space-y-4 overflow-y-auto overflow-x-hidden scroll-smooth no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            {navSections.map((section, sIdx) => (
              <div key={section.title} className="space-y-1">
                {/* Collapsed Mode Separator Line (< xl when collapsed) */}
                <div
                  className={`xl:hidden transition-opacity duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                    isExpandedOnMobile
                      ? "opacity-0 pointer-events-none h-0 my-0 overflow-hidden"
                      : "opacity-100"
                  }`}
                >
                  {sIdx > 0 && <div className="h-px bg-white/10 my-2 mx-1" />}
                </div>

                {/* Expanded Section Module Title with smooth fluid expansion */}
                <div
                  className={`flex px-3 items-center justify-between overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                    isExpandedOnMobile
                      ? "opacity-100 max-h-7 mt-1 pointer-events-auto translate-x-0"
                      : "opacity-0 max-h-0 mt-0 pointer-events-none -translate-x-1 xl:opacity-100 xl:max-h-7 xl:mt-1 xl:pointer-events-auto xl:translate-x-0"
                  }`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A93B2] font-display whitespace-nowrap">
                    {section.title}
                  </span>
                  <span className="h-px bg-white/10 flex-1 ml-3" />
                </div>

                {/* Section Items */}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = isLinkActive(item);

                    return (
                      <div key={item.href}>
                        <Link
                          href={item.href}
                          onClick={handleLinkClick}
                          title={item.label}
                        >
                          <div
                            className={`flex items-center rounded-xl transition-all duration-200 cursor-pointer ${
                              active
                                ? "bg-[#FF6B35] text-white shadow-subtle"
                                : "text-[#C3CBE3] hover:text-white hover:bg-white/10"
                            }`}
                          >
                            {/* Centered Icon Container (Fixed 40px width so icon never jitters) */}
                            <div className="w-10 h-10 flex items-center justify-center flex-shrink-0">
                              <Icon
                                className={`text-base flex-shrink-0 transition-colors duration-200 ${
                                  active ? "text-white" : "text-[#8A93B2] group-hover:text-white"
                                }`}
                              />
                            </div>

                            {/* Label & Active Dot (Fluid glide & fade) */}
                            <div
                              className={`flex items-center justify-between flex-1 min-w-0 pr-3 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                                isExpandedOnMobile
                                  ? "opacity-100 max-w-[200px] translate-x-0"
                                  : "opacity-0 max-w-0 -translate-x-1.5 xl:opacity-100 xl:max-w-[200px] xl:translate-x-0"
                              }`}
                            >
                              <span className="whitespace-nowrap tracking-tight text-xs sm:text-sm font-semibold truncate">
                                {item.label}
                              </span>
                              {active && (
                                <span className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0 ml-2" />
                              )}
                            </div>
                          </div>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Admin Profile Pill Footer with Logout */}
        <div className="p-2.5 xl:p-3 pb-6 xl:pb-6 border-t border-white/10 bg-[#111B3C] flex-shrink-0">
          <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-1.5 hover:border-white/25 transition-colors">
            {/* User Avatar (Fixed 36px so it stays rock steady) */}
            <Link
              href="/admin/profile"
              title="Seller Profile & Settings"
              aria-label="Seller Profile & Settings"
              className="w-9 h-9 rounded-full bg-[#FF6B35] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 shadow-xs cursor-pointer hover:bg-[#E85A26] transition-all duration-200 active:scale-95"
            >
              {(sellerName || "A").charAt(0).toUpperCase()}
            </Link>

            {/* Profile Info & Logout Button (Fluid glide & fade) */}
            <div
              className={`flex items-center justify-between flex-1 min-w-0 overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] ${
                isExpandedOnMobile
                  ? "opacity-100 max-w-[210px] ml-2.5 pr-1 translate-x-0"
                  : "opacity-0 max-w-0 ml-0 -translate-x-1.5 xl:opacity-100 xl:max-w-[210px] xl:ml-2.5 xl:pr-1 xl:translate-x-0"
              }`}
            >
              <Link href="/admin/profile" className="min-w-0 flex-1 pr-2 group block" title="View Seller Profile & Settings">
                <div className="text-xs font-bold text-white group-hover:text-[#FF6B35] truncate whitespace-nowrap leading-tight transition-colors">
                  {sellerName}
                </div>
                <div className="text-[10px] text-[#8A93B2] truncate whitespace-nowrap font-mono">
                  {sellerId}
                </div>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await signOut({ redirect: false });
                  } catch {}
                  sellerLogout("/admin/login");
                }}
                title="Log out"
                aria-label="Log out"
                className="p-1.5 rounded-lg text-[#8A93B2] hover:text-red-300 hover:bg-white/10 transition-colors flex-shrink-0 cursor-pointer"
              >
                <FiLogOut className="text-base" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default DashboardSidebar;
