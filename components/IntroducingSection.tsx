// *********************
// Role of the component: Brand intro strip between hero and categories
// Name of the component: IntroducingSection.tsx
// Version: 5.0 – Professional Modern Ecommerce Theme
// *********************

import React from "react";
import { FiTruck, FiShield, FiRefreshCcw, FiHeadphones } from "react-icons/fi";

const features = [
  {
    icon: FiTruck,
    title: "Free Express Shipping",
    sub: "On orders over $50",
  },
  {
    icon: FiShield,
    title: "2-Year Official Warranty",
    sub: "Comprehensive protection",
  },
  {
    icon: FiRefreshCcw,
    title: "30-Day Easy Returns",
    sub: "100% money-back guarantee",
  },
  {
    icon: FiHeadphones,
    title: "24/7 Expert Support",
    sub: "Dedicated technical specialists",
  },
];

const IntroducingSection = () => {
  return (
    <section className="bg-white border-b border-[#E5E5E5] py-4 px-6 lg:px-12">
      <div className="max-w-screen-2xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map(({ icon: Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3 py-1.5">
              <div className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F5F5F5] text-[#171717] flex-shrink-0">
                <Icon className="text-sm" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#171717] leading-tight">{title}</p>
                <p className="text-[11px] text-[#737373] mt-0.5">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default IntroducingSection;
