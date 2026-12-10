"use client";

import React from "react";
import Link from "next/link";

export default function LandingFooter() {
  return (
    <footer className="py-14 bg-[#0E1731] text-white border-t border-white/10">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          {/* Col 1: Platform Brand */}
          <div className="col-span-2 space-y-3">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-xl bg-white text-[#111B3C] flex items-center justify-center font-black text-lg shadow-sm group-hover:scale-105 transition-transform">
                <span className="text-[#FF6B35]">Z</span>
              </div>
              <span className="text-base font-black text-white tracking-tight">
                Zoho <span className="text-[#FF6B35]">Multi-Commerce</span>
              </span>
            </Link>
            <p className="text-xs text-white/60 max-w-sm leading-relaxed">
              Empowering businesses to launch, brand, and scale multi-tenant online storefronts with native Zoho
              Commerce synchronization and single-dashboard control.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Platform</h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li>
                <a href="#hero" className="hover:text-white transition-colors">
                  Overview
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-white transition-colors">
                  Features Grid
                </a>
              </li>
              <li>
                <a href="#dashboard" className="hover:text-white transition-colors">
                  Dashboard Preview
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing Tiers
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Ecosystem */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Integrations</h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li>Zoho Commerce</li>
              <li>Zoho Inventory</li>
              <li>Zoho Books & GST</li>
              <li>Zoho CRM</li>
              <li>Zoho Analytics</li>
            </ul>
          </div>

          {/* Col 4: Administrative */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Portals</h4>
            <ul className="space-y-2 text-xs text-white/60">
              <li>
                <Link href="/admin/login" className="hover:text-white transition-colors">
                  Admin Sign In
                </Link>
              </li>
              <li>
                <Link href="/admin/register" className="hover:text-white transition-colors">
                  Merchant Registration
                </Link>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white transition-colors">
                  Pricing Tiers
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50 gap-4">
          <p>© {new Date().getFullYear()} Zoho Multi-Commerce SaaS. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-white/80 cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-white/80 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-white/80 cursor-pointer transition-colors">Security Whitepaper</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

