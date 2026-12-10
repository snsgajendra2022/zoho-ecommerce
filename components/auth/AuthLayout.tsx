"use client";

import React from "react";
import Link from "next/link";

interface AuthLayoutProps {
  children: React.ReactNode;
  brandSubtitle?: string;
  backLink?: {
    href: string;
    label: string;
  };
  visualContent?: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  brandSubtitle = "Enterprise Commerce Cloud",
  backLink,
  visualContent,
}) => {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-white flex flex-col lg:flex-row text-[#171B2D]">
      {/* ── LEFT PANEL: CLEAN MINIMAL BRAND IDENTITY (~45% desktop) ── */}
      <aside className="hidden lg:flex lg:w-[45%] bg-[#111B3C] text-white flex-col justify-between p-10 xl:p-14 2xl:p-16 relative overflow-hidden border-r border-[#252B3A]">
        {/* Subtle 2D ambient gradient accents */}
        <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-[#7957FF]/15 rounded-full blur-[120px]" />
        <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 bg-[#FF6B35]/15 rounded-full blur-[120px]" />

        {/* Top: Brand Logo */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-white/10 text-white flex items-center justify-center font-black text-xl border border-white/15 group-hover:bg-[#FF6B35] transition-colors shadow-xs">
              <span className="text-[#FF6B35] group-hover:text-white transition-colors">Z</span>
            </div>
            <div>
              <span className="text-2xl font-black tracking-tight text-white block leading-none font-display">
                Zoho <span className="text-[#FF6B35]">Multi-Commerce</span>
              </span>
              <span className="text-xs font-medium tracking-wide text-slate-400 mt-1 block">
                {brandSubtitle}
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Optional Clean Platform Visual */}
        <div className="relative z-10 my-auto py-8">
          {visualContent}
        </div>

        {/* Bottom: Legal & System Info */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Zoho Multi-Commerce</span>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-white transition-colors">Privacy</Link>
            <span>·</span>
            <Link href="/" className="hover:text-white transition-colors">Terms</Link>
            <span>·</span>
            <Link href="/" className="hover:text-white transition-colors">Security</Link>
          </div>
        </div>
      </aside>

      {/* ── RIGHT PANEL: FULL-HEIGHT AUTHENTICATION AREA (~55% desktop, 100% mobile) ── */}
      <main className="flex-1 lg:w-[55%] flex flex-col justify-between bg-white min-h-screen min-h-[100dvh]">
        {/* Mobile / Tablet Header */}
        <header className="lg:hidden flex items-center justify-between px-6 py-5 bg-white border-b border-[#E5E8EF]">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-[#111B3C] text-white flex items-center justify-center font-bold text-base">
              <span className="text-[#FF6B35]">Z</span>
            </div>
            <span className="text-lg font-black tracking-tight text-[#111B3C]">
              Zoho <span className="text-[#FF6B35]">Commerce</span>
            </span>
          </Link>
          {backLink && (
            <Link
              href={backLink.href}
              className="text-xs text-[#737B8C] hover:text-[#111B3C] transition-colors font-semibold"
            >
              {backLink.label}
            </Link>
          )}
        </header>

        {/* Desktop Top Bar (Back navigation) */}
        {backLink && (
          <div className="hidden lg:flex items-center justify-end px-10 xl:px-16 pt-8 pb-2">
            <Link
              href={backLink.href}
              className="text-xs text-[#737B8C] hover:text-[#111B3C] transition-colors font-medium"
            >
              {backLink.label}
            </Link>
          </div>
        )}

        {/* Form Container: Vertically and horizontally aligned, uses full available layout */}
        <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-16 xl:px-24 2xl:px-28 py-8 sm:py-12">
          {children}
        </div>

        {/* Mobile Footer */}
        <footer className="lg:hidden px-6 py-4 text-center border-t border-[#E5E8EF] text-xs text-[#737B8C]">
          © {new Date().getFullYear()} Zoho Multi-Commerce
        </footer>
      </main>
    </div>
  );
};
