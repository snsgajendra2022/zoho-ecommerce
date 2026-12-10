"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiArrowRight, FiMenu, FiX } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";

export default function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: "Overview", href: "#hero" },
    { label: "Zoho Ecosystem", href: "#zoho-commerce" },
    { label: "Features", href: "#features" },
    { label: "Dashboard", href: "#dashboard" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#E5E8EF] transition-all">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 h-18 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
          <div className="w-10 h-10 rounded-xl bg-[#111B3C] text-white flex items-center justify-center font-black text-xl shadow-sm group-hover:bg-[#252B3A] transition-colors duration-200">
            <span className="text-[#FF6B35]">Z</span>
          </div>
          <div>
            <span className="text-lg font-black tracking-tight text-[#111B3C] block leading-none">
              Zoho <span className="text-[#FF6B35]">Multi-Commerce</span>
            </span>
            <span className="text-[10px] font-semibold tracking-wider text-[#737B8C] uppercase">
              Enterprise SaaS Edition
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-semibold text-[#737B8C]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#111B3C] transition-colors py-1 relative hover:underline decoration-[#FF6B35] underline-offset-8"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            href="/admin/login"
            className="px-4 py-2.5 text-sm font-bold text-[#111B3C] hover:text-[#252B3A] hover:bg-[#F6F8FC] rounded-xl border border-[#E5E8EF] transition-all"
          >
            Sign In
          </Link>
          <Link
            href="/admin/register"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-[#FF6B35] hover:bg-[#E85E22] rounded-xl shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
          >
            <span>Create Your Store</span>
            <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2.5 rounded-xl border border-[#E5E8EF] text-[#111B3C] lg:hidden hover:bg-[#F6F8FC] transition-colors"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <FiX className="w-5 h-5" /> : <FiMenu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden bg-white border-b border-[#E5E8EF] px-5 py-5 space-y-3 shadow-lg overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold text-[#737B8C]">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2.5 rounded-lg hover:bg-[#F6F8FC] hover:text-[#111B3C] transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-[#E5E8EF] flex flex-col gap-2">
              <Link
                href="/admin/login"
                className="w-full text-center py-2.5 text-sm font-bold text-[#111B3C] bg-[#F6F8FC] border border-[#E5E8EF] rounded-xl"
              >
                Sign In to Admin
              </Link>
              <Link
                href="/admin/register"
                className="w-full text-center py-2.5 text-sm font-bold text-white bg-[#FF6B35] rounded-xl shadow-md"
              >
                Create Your Store
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

