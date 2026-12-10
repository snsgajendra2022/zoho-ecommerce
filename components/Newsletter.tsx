// *********************
// Role of the component: Newsletter signup
// Name of the component: Newsletter.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

import React from "react";
import { FiMail, FiArrowRight } from "react-icons/fi";

const Newsletter = () => {
  return (
    <section className="bg-white border-t border-[#E5E5E5] py-14 px-6 lg:px-12">
      <div className="max-w-screen-2xl mx-auto">
        <div className="max-w-xl mx-auto text-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373] block mb-1">
            Newsletter
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171717] mb-2">
            Stay in the Loop
          </h2>
          <p className="text-xs sm:text-sm text-[#737373] mb-6 leading-relaxed">
            Subscribe for exclusive member deals, early access to new releases, and curated tech guides.
          </p>

          <form className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] text-sm pointer-events-none" />
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Enter your email address"
                className="w-full pl-10 pr-4 h-10 text-xs sm:text-sm rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] text-[#171717] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#171717] focus:bg-white transition-all shadow-2xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 bg-[#171717] hover:bg-[#262626] text-white text-xs font-bold px-6 h-10 rounded-xl transition-all shadow-2xs whitespace-nowrap"
            >
              <span>Subscribe</span>
              <FiArrowRight className="text-xs" />
            </button>
          </form>

          <p className="text-[11px] text-[#737373] mt-3">
            Zero spam. Unsubscribe anytime with 1-click.{" "}
            <a href="#" className="underline hover:text-[#171717]">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;