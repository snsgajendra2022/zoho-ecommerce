"use client";

import React from "react";
import LandingHeader from "./landing/LandingHeader";
import HeroSection from "./landing/HeroSection";
import StatsSection from "./landing/StatsSection";
import ZohoSection from "./landing/ZohoSection";
import FeaturesSection from "./landing/FeaturesSection";
import HowItWorksSection from "./landing/HowItWorksSection";
import DashboardSection from "./landing/DashboardSection";
import IntegrationSection from "./landing/IntegrationSection";
import ComparisonSection from "./landing/ComparisonSection";
import PricingSection from "./landing/PricingSection";
import FAQSection from "./landing/FAQSection";
import ContactSection from "./landing/ContactSection";
import LandingFooter from "./landing/LandingFooter";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#171B2D] font-sans antialiased selection:bg-[#FF6B35]/20 selection:text-[#111B3C] overflow-x-hidden">
      {/* 1. Header & Navigation */}
      <LandingHeader />

      <main>
        {/* 2. Hero Section */}
        <HeroSection />

        {/* 3. Statistics Section */}
        <StatsSection />

        {/* 4. Zoho Ecosystem Section */}
        <ZohoSection />

        {/* 5. Capabilities & Features Grid */}
        <FeaturesSection />

        {/* 6. How It Works (3-Step Onboarding) */}
        <HowItWorksSection />

        {/* 7. Centralized Dashboard Cockpit */}
        <DashboardSection />

        {/* 8. Zoho Cloud Integration & Sync Streams */}
        <IntegrationSection />

        {/* 9. Comparison: Traditional vs Multi-Commerce */}
        <ComparisonSection />

        {/* 10. SaaS Pricing Tiers */}
        <PricingSection />

        {/* 11. Testimonials & FAQ Accordion */}
        <FAQSection />

        {/* 12. Final CTA & Enterprise Consultation */}
        <ContactSection />
      </main>

      {/* 13. Enterprise Footer */}
      <LandingFooter />
    </div>
  );
}
