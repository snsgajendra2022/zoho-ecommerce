"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface CenteredAuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  maxWidthClass?: string; // e.g. "max-w-[420px]" for login or "max-w-[460px]" for signup
  backLink?: {
    href: string;
    label: string;
  };
}

export const CenteredAuthLayout: React.FC<CenteredAuthLayoutProps> = ({
  children,
  title,
  subtitle,
  badge,
  maxWidthClass = "max-w-[420px]",
  backLink,
}) => {
  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-[#F6F8FC] flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 relative overflow-x-hidden selection:bg-[#FF6B35]/20 selection:text-[#111B3C]">
      {/* Subtle, soft ambient background glow */}
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[140px] opacity-40 bg-gradient-to-tr from-[#7957FF]/10 via-[#FF6B35]/10 to-transparent"
        aria-hidden="true"
      />

      {/* Main Centered Container with Controlled Maximum Width */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.215, 0.61, 0.355, 1] }}
        className={`w-full ${maxWidthClass} relative z-10 flex flex-col items-center`}
      >
        {/* Brand Logo & Platform Title */}
        <div className="mb-6 text-center flex flex-col items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group focus:outline-hidden"
            title="Go to homepage"
          >
            <div className="w-10 h-10 rounded-xl bg-[#111B3C] text-white flex items-center justify-center font-black text-lg shadow-xs group-hover:bg-[#FF6B35] transition-colors duration-200">
              <span className="text-[#FF6B35] group-hover:text-white transition-colors">Z</span>
            </div>
            <div className="text-left">
              <span className="text-xl font-black tracking-tight text-[#111B3C] block leading-none font-display">
                Zoho <span className="text-[#FF6B35]">Multi-Commerce</span>
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-[#737B8C] uppercase block mt-1">
                Enterprise Commerce
              </span>
            </div>
          </Link>

          {badge && (
            <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#111B3C]/5 text-[#111B3C] border border-[#111B3C]/10">
              <span>{badge}</span>
            </div>
          )}
        </div>

        {/* Premium Authentication Card */}
        <div className="w-full bg-white border border-[#E5E7EB] rounded-[16px] shadow-[0_4px_20px_rgba(17,27,60,0.06)] p-6 sm:p-8 md:p-10 transition-all duration-200">
          <div className="mb-6 text-center">
            <h1 className="text-2xl sm:text-[26px] font-black text-[#111B3C] tracking-tight font-display">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-[13px] text-[#737B8C] mt-1.5 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>

          {/* Form Content */}
          {children}
        </div>

        {/* Back navigation link if provided */}
        {backLink && (
          <div className="mt-5 text-center">
            <Link
              href={backLink.href}
              className="text-xs text-[#737B8C] hover:text-[#111B3C] transition-colors font-medium hover:underline"
            >
              {backLink.label}
            </Link>
          </div>
        )}

        {/* Subtle Copyright / Legal Footer */}
        <p className="mt-6 text-[11px] text-[#737B8C]/80 text-center">
          © {new Date().getFullYear()} Zoho Multi-Commerce. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
};

