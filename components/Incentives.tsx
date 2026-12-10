// *********************
// Role of the component: Incentives / Trust signals section
// Name of the component: Incentives.tsx
// Version: 6.0 – Professional Modern Ecommerce Theme
// *********************

import React from "react";
import { FiTruck, FiHeadphones, FiShield, FiRepeat } from "react-icons/fi";

const incentives = [
  {
    icon: FiTruck,
    name: "Free Express Shipping",
    description: "Complimentary delivery on all orders over $50, delivered direct to your door within 2-3 business days.",
  },
  {
    icon: FiHeadphones,
    name: "24/7 Expert Support",
    description: "Our dedicated technical specialists are available around the clock to assist you with any questions.",
  },
  {
    icon: FiShield,
    name: "2-Year Official Warranty",
    description: "Every electronic device includes an extended 24-month manufacturer guarantee for total peace of mind.",
  },
  {
    icon: FiRepeat,
    name: "30-Day Easy Returns",
    description: "Changed your mind? Return any unopened product within 30 days for a full immediate refund.",
  },
];

const Incentives = () => {
  return (
    <section className="py-14 px-6 lg:px-12 bg-[#FAFAFA] border-b border-[#E5E5E5]">
      <div className="max-w-screen-2xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737373] block mb-0.5">
            The Zoho Ecommerce Standard
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-[#171717]">
            Why Tech Enthusiasts Choose Us
          </h2>
          <p className="text-xs sm:text-sm text-[#737373] mt-1">
            Built on reliability, lightning-fast logistics, and world-class customer service.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {incentives.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.name}
                className="flex flex-col gap-3 p-5 rounded-xl bg-white border border-[#E5E5E5] hover:border-[#171717] hover:shadow-subtle transition-all duration-200"
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#F5F5F5] text-[#171717]">
                  <Icon className="text-lg" />
                </div>
                <div>
                  <h3 className="font-bold text-[#171717] text-xs sm:text-sm mb-1">{item.name}</h3>
                  <p className="text-xs text-[#737373] leading-relaxed">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Incentives;