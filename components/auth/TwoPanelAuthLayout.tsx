"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLastStore } from "@/lib/useLastStore";
import { usePathname } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { formatSlugToName, isReservedSlug } from "@/lib/storeUrl";

interface TwoPanelAuthLayoutProps {
  children: React.ReactNode;
  portalBadge?: string;
  leftHeadline: string;
  leftDescription?: string;
  leftIllustrationSrc?: string; // Optional illustration image, e.g. "/assets/logo-panel.png"
  formCardMaxWidthClass?: string; // e.g. "max-w-[400px]" for login, "max-w-[440px]" for signup
  backLink?: {
    href: string;
    label: string;
  };
}

export const TwoPanelAuthLayout: React.FC<TwoPanelAuthLayoutProps> = ({
  children,
  portalBadge,
  leftHeadline,
  leftDescription,
  leftIllustrationSrc,
  formCardMaxWidthClass = "max-w-[400px]",
  backLink,
}) => {
  const context = useStore();
  const lastStore = useLastStore(
    context?.storeSlug || null,
    context?.storeName || (context?.storeSlug ? formatSlugToName(context.storeSlug) : null)
  );
  // Under a store address the page takes that store's theme (see globals.css)
  const pathname = usePathname() || "";
  const matchedSlug = /^[/]([^/]+)[/](login|register|forgot-password|reset-password)$/.exec(pathname)?.[1] || null;
  // /admin/login is the seller portal, not a store, so it keeps the platform look
  const urlSlug = matchedSlug && !isReservedSlug(matchedSlug) ? matchedSlug : null;
  const store = urlSlug
    ? { storeSlug: urlSlug, storeName: (lastStore.storeSlug === urlSlug && lastStore.storeName) || context?.storeName || formatSlugToName(urlSlug) }
    : portalBadge?.startsWith("Customer") && lastStore.storeName
    ? lastStore
    : null;
  const themed = Boolean(urlSlug);
  const homeHref = store ? `/${store.storeSlug}` : "/";
  const brand = store?.storeName || "Zoho Multi-Commerce";
  const initial = brand.charAt(0).toUpperCase();

  return (
    <div className={`${themed ? "store-auth " : ""}min-h-screen min-h-[100dvh] w-full bg-[var(--auth-soft,#F3F5F9)] flex items-center justify-center p-0 sm:p-6 md:p-8 lg:p-10 relative overflow-x-hidden selection:bg-[#FF6B35]/20 selection:text-[var(--auth-ink,#111B3C)]`}>
      {/* ── UNIFIED CENTERED 80% WIDTH TWO-PANEL CARD (max 1400px) ── */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.215, 0.61, 0.355, 1] }}
        className="w-full sm:w-[92%] lg:w-[80%] max-w-[1400px] min-h-screen sm:min-h-[680px] lg:min-h-[720px] bg-white sm:rounded-[24px] sm:border sm:border-[var(--auth-line,#E5E8EF)] sm:shadow-[0_12px_40px_rgba(17,27,60,0.08)] overflow-hidden flex flex-col lg:flex-row relative z-10"
      >
        {/* ── LEFT PANEL (42% width of the card) - BALANCED ENTERPRISE TYPOGRAPHY & VISUAL ── */}
        <aside className="hidden lg:flex lg:w-[42%] bg-[var(--auth-panel,#111B3C)] text-white flex-col justify-between p-8 xl:p-12 2xl:px-14 2xl:py-12 relative overflow-hidden border-r border-[#252B3A]">
          {/* Subtle ambient 2D background glow */}
          <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-[#7957FF]/12 rounded-full blur-[120px]" />
          <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 bg-[#FF6B35]/12 rounded-full blur-[120px]" />

          {/* Top: Zoho Multi-Commerce Branding */}
          <div className="relative z-10">
            <Link href={homeHref} className="inline-flex items-center gap-3 group focus:outline-hidden" title="Go to homepage">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center font-black text-xl border border-white/15 group-hover:bg-[var(--auth-accent,#FF6B35)] transition-colors duration-200 shadow-xs">
                <span className="text-[var(--auth-accent,#FF6B35)] group-hover:text-white transition-colors duration-200">{initial}</span>
              </div>
              <div>
                <span className="text-[21px] font-[750] tracking-tight text-white block leading-none font-display">
                  {brand}
                </span>
                <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase block mt-1.5">
                  {store ? "Online Store" : "Enterprise Cloud"}
                </span>
              </div>
            </Link>
          </div>

          {/* Center: Badge, Headline, Description, and Optional Illustration */}
          <div className="relative z-10 my-auto py-6 space-y-4 max-w-[460px]">
            {portalBadge && (
              <div>
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-[13px] font-[700] tracking-wider uppercase bg-white/10 text-white border border-white/10">
                  {portalBadge}
                </span>
              </div>
            )}

            <h2 className="text-[clamp(32px,2.6vw,44px)] font-[800] text-white tracking-tight leading-[1.15] font-display text-balance">
              {leftHeadline}
            </h2>

            {leftDescription && (
              <p className="text-[clamp(16px,1.25vw,20px)] text-slate-300 font-[400] leading-[1.5] text-pretty">
                {leftDescription}
              </p>
            )}

            {/* Optional Left Panel Illustration (e.g. logo-panel.png) */}
            {leftIllustrationSrc && (
              <div className="pt-2 w-full flex items-center justify-center">
                <div className="relative w-full max-w-[390px] aspect-[2/1] overflow-hidden bg-transparent">
                  <Image
                    src={leftIllustrationSrc}
                    alt="Zoho Multi-Commerce Storefront and Cloud Sync"
                    fill
                    sizes="(max-width: 1024px) 100vw, 420px"
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bottom: Legal & Copyright Footer */}
          <div className="relative z-10 pt-5 border-t border-white/10 flex items-center justify-between text-[12px] xl:text-[13px] font-[400] text-slate-400">
            <span>© {new Date().getFullYear()} {brand}</span>
            <div className="flex items-center gap-4">
              <Link href="/" className="hover:text-white transition-colors duration-150">Privacy</Link>
              <span>·</span>
              <Link href="/" className="hover:text-white transition-colors duration-150">Terms</Link>
            </div>
          </div>
        </aside>

        {/* ── RIGHT PANEL (58% width of the card) - COMFORTABLE FORM CONTAINER ── */}
        <main className="flex-1 lg:w-[58%] bg-white flex flex-col justify-between min-h-[580px] sm:min-h-0">
          {/* Mobile Header (Hidden on desktop) */}
          <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white border-b border-[var(--auth-line,#E5E8EF)]">
            <Link href={homeHref} className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-[var(--auth-panel,#111B3C)] text-white flex items-center justify-center font-bold text-sm">
                <span className="text-[var(--auth-accent,#FF6B35)]">{initial}</span>
              </div>
              <span className="text-base font-black tracking-tight text-[var(--auth-ink,#111B3C)]">
                {brand}
              </span>
            </Link>
            {backLink && (
              <Link
                href={backLink.href}
                className="text-xs text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] transition-colors font-medium"
              >
                {backLink.label}
              </Link>
            )}
          </header>

          {/* Desktop Top Navigation Bar: Back link */}
          {backLink && (
            <div className="hidden lg:flex items-center justify-end px-8 xl:px-12 pt-6 pb-2">
              <Link
                href={backLink.href}
                className="text-xs text-[var(--auth-muted,#737B8C)] hover:text-[var(--auth-ink,#111B3C)] transition-colors font-medium hover:underline"
              >
                {backLink.label}
              </Link>
            </div>
          )}

          {/* Center Area: Vertically and horizontally centered form */}
          <div className="flex-1 flex items-center justify-center p-6 sm:p-8 md:p-10 lg:p-12">
            <div className={`w-full ${formCardMaxWidthClass}`}>
              {children}
            </div>
          </div>

          {/* Mobile Footer */}
          <footer className="lg:hidden px-6 py-4 text-center border-t border-[var(--auth-line,#E5E8EF)] text-xs text-[var(--auth-muted,#737B8C)]">
            © {new Date().getFullYear()} {brand}
          </footer>
        </main>
      </motion.div>
    </div>
  );
};
